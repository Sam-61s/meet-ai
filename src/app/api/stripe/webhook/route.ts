import { db } from "@/db";
import { subscriptions } from "@/db/schema";
import { getStripe } from "@/lib/stripe";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { NextResponse } from "next/server";
import type Stripe from "stripe";

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header" },
      { status: 400 }
    );
  }

  const stripeClient = getStripe();
  let event: Stripe.Event;
  try {
    event = stripeClient.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("[STRIPE_WEBHOOK_VERIFY_ERROR]", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        const plan = session.metadata?.plan;

        if (!userId || !plan || !session.subscription) break;

        const subscription = await stripeClient.subscriptions.retrieve(
          session.subscription as string
        );

        await db
          .insert(subscriptions)
          .values({
            id: nanoid(),
            userId,
            stripeCustomerId: subscription.customer as string,
            stripeSubscriptionId: subscription.id,
            stripePriceId: subscription.items.data[0]?.price.id ?? "",
            plan,
            status: "active",
            currentPeriodEnd: new Date(
              subscription.current_period_end * 1000
            ),
          })
          .onConflictDoUpdate({
            target: subscriptions.stripeCustomerId,
            set: {
              stripeSubscriptionId: subscription.id,
              stripePriceId: subscription.items.data[0]?.price.id ?? "",
              plan,
              status: "active",
              currentPeriodEnd: new Date(
                subscription.current_period_end * 1000
              ),
              updatedAt: new Date(),
            },
          });

        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;

        const statusMap: Record<string, string> = {
          active: "active",
          past_due: "past_due",
          canceled: "cancelled",
          trialing: "trialing",
        };
        const mappedStatus = statusMap[subscription.status] ?? "cancelled";

        await db
          .update(subscriptions)
          .set({
            stripePriceId: subscription.items.data[0]?.price.id ?? "",
            status: mappedStatus as
              | "active"
              | "cancelled"
              | "past_due"
              | "trialing",
            currentPeriodEnd: new Date(
              subscription.current_period_end * 1000
            ),
            updatedAt: new Date(),
          })
          .where(eq(subscriptions.stripeSubscriptionId, subscription.id));

        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;

        await db
          .update(subscriptions)
          .set({
            status: "cancelled",
            updatedAt: new Date(),
          })
          .where(eq(subscriptions.stripeSubscriptionId, subscription.id));

        break;
      }
    }
  } catch (err) {
    console.error("[STRIPE_WEBHOOK_HANDLER_ERROR]", err);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }

  return NextResponse.json({ received: true });
}
