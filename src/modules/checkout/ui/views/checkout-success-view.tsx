"use client";

import Link from "next/link";
import { CircleCheckIcon } from "lucide-react";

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

interface CheckoutSuccessViewProps {
  planName: string;
  amountPaid: string;
}

export const CheckoutSuccessView = ({
  planName,
  amountPaid,
}: CheckoutSuccessViewProps) => {
  return (
    <div className="flex-1 flex items-center justify-center p-4 sm:p-6 md:p-8">
      <Card className="w-full max-w-sm sm:max-w-md text-center">
        <CardHeader className="flex flex-col items-center gap-2 p-5 sm:p-6">
          <div className="rounded-full bg-emerald-500/10 p-3 sm:p-4">
            <CircleCheckIcon className="size-10 sm:size-12 text-emerald-500" />
          </div>
          <CardTitle className="text-xl sm:text-2xl">You&apos;re all set!</CardTitle>
          <CardDescription>
            Your subscription has been activated successfully.
          </CardDescription>
        </CardHeader>

        <Separator />

        <CardContent className="pt-6">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Plan</span>
            <span className="font-medium">{planName}</span>
          </div>
          <div className="flex justify-between text-sm mt-2">
            <span className="text-muted-foreground">Amount</span>
            <span className="font-medium">{amountPaid}/mo</span>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-3">
          <Button className="w-full" asChild>
            <Link href="/">Go to Dashboard</Link>
          </Button>
          <Button variant="outline" className="w-full" asChild>
            <Link href="/upgrade">Manage Subscription</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};
