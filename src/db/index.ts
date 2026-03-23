import { neon, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

// Handle Neon auto-suspend cold starts.
//
// Neon free-tier databases suspend after ~5 min of inactivity. The first
// HTTP query after suspension fails because Node's undici client waits up
// to 10 s for a TCP connection that Neon never accepts while waking up.
//
// Strategy: cap each attempt at 5 s with AbortController, then wait 4 s
// (giving the DB time to wake up) before retrying. Three attempts cover
// the typical Neon wakeup window of 5-10 s.
neonConfig.fetchFunction = async (
  url: Parameters<typeof fetch>[0],
  options?: Parameters<typeof fetch>[1]
): Promise<Response> => {
  const MAX_RETRIES = 3;
  const ATTEMPT_TIMEOUT_MS = 5_000;
  const RETRY_DELAY_MS = 4_000;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), ATTEMPT_TIMEOUT_MS);

    const signal = options?.signal
      ? AbortSignal.any([controller.signal, options.signal])
      : controller.signal;

    try {
      const res = await fetch(url, { ...options, signal });
      clearTimeout(tid);
      return res;
    } catch (err) {
      clearTimeout(tid);

      const isRetryable =
        err instanceof Error &&
        (err.name === "AbortError" ||
          err.message.includes("fetch failed") ||
          err.message.includes("ETIMEDOUT") ||
          (err as Error & { cause?: { code?: string } }).cause?.code ===
            "ETIMEDOUT");

      if (!isRetryable || attempt === MAX_RETRIES) throw err;

      await new Promise<void>((r) => setTimeout(r, RETRY_DELAY_MS));
    }
  }
  throw new Error("unreachable");
};

const sql = neon(process.env.DATABASE_URL!);
export const db = drizzle({ client: sql });
