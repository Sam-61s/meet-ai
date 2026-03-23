"use client";

import { useState } from "react";
import { CheckIcon, LoaderIcon, XIcon } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface Feature {
  label: string;
  included: boolean;
}

interface Plan {
  id: string;
  name: string;
  price: string;
  period: string;
  description: string;
  features: Feature[];
  highlighted: boolean;
}

const plans: Plan[] = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "/mo",
    description: "Get started with the basics",
    highlighted: false,
    features: [
      { label: "Up to 3 agents", included: true },
      { label: "5 meetings per month", included: true },
      { label: "Basic meeting summaries", included: true },
      { label: "Meeting recording", included: false },
      { label: "AI-powered summaries", included: false },
      { label: "Priority support", included: false },
      { label: "Custom integrations", included: false },
      { label: "SSO & custom branding", included: false },
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: "$19",
    period: "/mo",
    description: "For teams that need more power",
    highlighted: true,
    features: [
      { label: "Unlimited agents", included: true },
      { label: "50 meetings per month", included: true },
      { label: "Basic meeting summaries", included: true },
      { label: "Meeting recording", included: true },
      { label: "AI-powered summaries", included: true },
      { label: "Priority support", included: true },
      { label: "Custom integrations", included: false },
      { label: "SSO & custom branding", included: false },
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "$49",
    period: "/mo",
    description: "For organizations at scale",
    highlighted: false,
    features: [
      { label: "Unlimited agents", included: true },
      { label: "Unlimited meetings", included: true },
      { label: "Basic meeting summaries", included: true },
      { label: "Meeting recording", included: true },
      { label: "AI-powered summaries", included: true },
      { label: "Dedicated support", included: true },
      { label: "Custom integrations", included: true },
      { label: "SSO & custom branding", included: true },
    ],
  },
];

const planOrder = ["free", "pro", "enterprise"];

const faqs = [
  {
    question: "Can I cancel my subscription at any time?",
    answer:
      "Yes, you can cancel your subscription at any time from your account settings. Your plan will remain active until the end of your current billing period.",
  },
  {
    question: "How does the billing cycle work?",
    answer:
      "Billing is on a monthly cycle starting from the date you subscribe. You'll be charged at the beginning of each cycle. If you upgrade mid-cycle, you'll be charged the prorated amount for the remaining days.",
  },
  {
    question: "Can I switch between plans?",
    answer:
      "Absolutely. You can upgrade or downgrade at any time. When upgrading, you'll get immediate access to the new features. When downgrading, the change takes effect at the start of your next billing cycle.",
  },
  {
    question: "What happens when I reach my meeting limit?",
    answer:
      "When you reach your monthly meeting limit, you'll need to wait until your next billing cycle or upgrade your plan to schedule additional meetings. Existing meetings already in progress won't be affected.",
  },
  {
    question: "Do you offer refunds?",
    answer:
      "We offer a full refund within the first 7 days of your subscription. After that, you can cancel at any time but refunds won't be issued for the remaining period.",
  },
];

interface UpgradeViewProps {
  currentPlan: "free" | "pro" | "enterprise";
}

export const UpgradeView = ({ currentPlan }: UpgradeViewProps) => {
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<string>("pro");

  const currentIndex = planOrder.indexOf(currentPlan);

  const handleUpgrade = async (planId: string) => {
    if (planId === "free" || planId === currentPlan) return;

    setLoadingPlan(planId);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: planId }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to create checkout session");
      }

      window.location.href = data.url;
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoadingPlan(null);
    }
  };

  const getButtonState = (planId: string) => {
    const planIndex = planOrder.indexOf(planId);

    if (planId === currentPlan) {
      return { label: "Current Plan", disabled: true, variant: "secondary" as const };
    }
    if (planId === "free") {
      return { label: "Free Plan", disabled: true, variant: "outline" as const };
    }
    if (planIndex < currentIndex) {
      return { label: "Downgrade", disabled: true, variant: "outline" as const };
    }
    return {
      label: "Upgrade Now",
      disabled: false,
      variant: plans.find((p) => p.id === planId)?.highlighted
        ? ("default" as const)
        : ("outline" as const),
    };
  };

  return (
    <div className="p-4 sm:p-6 md:p-8 max-w-5xl mx-auto w-full">
      <div className="text-center mb-8 sm:mb-10">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Upgrade your plan
        </h1>
        <p className="text-muted-foreground mt-2 max-w-lg mx-auto text-sm sm:text-base px-2">
          Choose the plan that fits your needs. Scale your AI meetings with more
          agents, recordings, and advanced features.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-12 sm:mb-16">
        {plans.map((plan) => {
          const btnState = getButtonState(plan.id);
          const isLoading = loadingPlan === plan.id;
          const isSelected = selectedPlan === plan.id;

          return (
            <Card
              key={plan.id}
              onClick={() => setSelectedPlan(plan.id)}
              className={cn(
                "relative flex flex-col cursor-pointer transition-all",
                isSelected && "ring-2 ring-primary shadow-lg sm:scale-[1.02]"
              )}
            >
              {plan.highlighted && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                  Most Popular
                </Badge>
              )}

              <CardHeader className="text-center">
                <CardTitle className="text-lg">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <div className="pt-2">
                  <span className="text-4xl font-bold tracking-tight">
                    {plan.price}
                  </span>
                  <span className="text-muted-foreground text-sm">
                    {plan.period}
                  </span>
                </div>
              </CardHeader>

              <Separator />

              <CardContent className="flex-1 pt-6">
                <ul className="space-y-3">
                  {plan.features.map((feature) => (
                    <li
                      key={feature.label}
                      className="flex items-center gap-2 text-sm"
                    >
                      {feature.included ? (
                        <CheckIcon className="size-4 text-emerald-500 shrink-0" />
                      ) : (
                        <XIcon className="size-4 text-muted-foreground/40 shrink-0" />
                      )}
                      <span
                        className={cn(
                          !feature.included && "text-muted-foreground/50"
                        )}
                      >
                        {feature.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter>
                <Button
                  className={cn(
                    "w-full focus-visible:border-primary focus-visible:ring-primary/40",
                    isSelected
                      ? "bg-primary text-primary-foreground hover:bg-primary/90"
                      : "border-border bg-background text-foreground hover:bg-background"
                  )}
                  variant={btnState.variant}
                  disabled={btnState.disabled || isLoading}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPlan(plan.id);
                    handleUpgrade(plan.id);
                  }}
                >
                  {isLoading ? (
                    <LoaderIcon className="size-4 animate-spin" />
                  ) : (
                    btnState.label
                  )}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <div className="max-w-2xl mx-auto px-0 sm:px-4">
        <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-center mb-4 sm:mb-6">
          Frequently Asked Questions
        </h2>
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, index) => (
            <AccordionItem key={index} value={`faq-${index}`}>
              <AccordionTrigger>{faq.question}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
};
