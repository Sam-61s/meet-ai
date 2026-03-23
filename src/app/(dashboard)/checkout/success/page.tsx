import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { SearchParams } from "nuqs/server";

import { auth } from "@/lib/auth";
import { getStripe } from "@/lib/stripe";
import { CheckoutSuccessView } from "@/modules/checkout/ui/views/checkout-success-view";

interface Props {
  searchParams: Promise<SearchParams>;
}

const Page = async ({ searchParams }: Props) => {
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

  const params = await searchParams;
  const sessionId = params.session_id as string | undefined;

  if (!sessionId) {
    redirect("/upgrade");
  }

  let planName = "Pro";
  let amountPaid = "$19.00";

  try {
    const checkoutSession = await getStripe().checkout.sessions.retrieve(
      sessionId,
      { expand: ["subscription"] }
    );

    planName =
      (checkoutSession.metadata?.plan ?? "pro").charAt(0).toUpperCase() +
      (checkoutSession.metadata?.plan ?? "pro").slice(1);

    if (checkoutSession.amount_total) {
      amountPaid = `$${(checkoutSession.amount_total / 100).toFixed(2)}`;
    }
  } catch {
    // Stripe lookup failed — show defaults
  }

  return <CheckoutSuccessView planName={planName} amountPaid={amountPaid} />;
};

export default Page;
