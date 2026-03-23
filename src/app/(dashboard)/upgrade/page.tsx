import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";

import { auth } from "@/lib/auth";
import { db } from "@/db";
import { subscriptions } from "@/db/schema";
import { UpgradeView } from "@/modules/upgrade/ui/views/upgrade-view";

const Page = async () => {
  let session;
  try {
    session = await auth.api.getSession({
      headers: await headers(),
    });
  } catch {
    redirect("/sign-in");
  }

  if (!session) {
    redirect("/sign-in");
  }

  let currentPlan: "free" | "pro" | "enterprise" = "free";
  try {
    const [activeSub] = await db
      .select({ plan: subscriptions.plan })
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.userId, session.user.id),
          eq(subscriptions.status, "active")
        )
      )
      .limit(1);

    currentPlan = (activeSub?.plan as "pro" | "enterprise") ?? "free";
  } catch {
    // DB temporarily unreachable (Neon cold start) — default to free
  }

  return <UpgradeView currentPlan={currentPlan} />;
};

export default Page;
