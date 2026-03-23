import { auth } from "@/lib/auth";
import { getStripe } from "@/lib/stripe";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

const priceMap: Record<string, string | undefined> = {
  pro: process.env.STRIPE_PRO_PRICE_ID,
  enterprise: process.env.STRIPE_ENTERPRISE_PRICE_ID,
};

const SESSION_RETRY_ATTEMPTS = 3;
const SESSION_RETRY_DELAY_MS = 1200;

async function getSessionWithRetry() {
  let lastError: unknown;

  for (let attempt = 1; attempt <= SESSION_RETRY_ATTEMPTS; attempt++) {
    try {
      const session = await auth.api.getSession({
        headers: await headers(),
      });
      return session;
    } catch (err) {
      lastError = err;

      if (attempt === SESSION_RETRY_ATTEMPTS) {
        throw lastError;
      }

      await new Promise<void>((resolve) =>
        setTimeout(resolve, SESSION_RETRY_DELAY_MS)
      );
    }
  }

  throw lastError;
}

export async function POST(req: Request) {
  try {
    let session;
    try {
      session = await getSessionWithRetry();
    } catch (err) {
      console.error("[STRIPE_CHECKOUT_AUTH_SESSION_ERROR]", err);
      return NextResponse.json(
        { error: "Auth service is warming up. Please try again in a moment." },
        { status: 503 }
      );
    }

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as { plan?: string };
    const plan = body.plan;

    if (!plan || !priceMap[plan]) {
      return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
    }

    const priceId = priceMap[plan]!;

    const checkoutSession = await getStripe().checkout.sessions.create({
      mode: "subscription",
      customer_email: session.user.email,
      metadata: {
        userId: session.user.id,
        plan,
      },
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/upgrade`,
    });

    return NextResponse.json({ url: checkoutSession.url });
  } catch (err) {
    console.error("[STRIPE_CHECKOUT_ERROR]", err);
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 }
    );
  }
}
