"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useConvexAuth, useAction, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { api } from "../convex/_generated/api";
import { Loader2 } from "lucide-react";
import { useState } from "react";

type PricingCardProps = {
  product: {
    _id: string;
    name: string;
    description?: string;
    metadata: any;
  };
  price: {
    stripeId: string;
    unitAmount?: number;
    currency: string;
    interval?: string;
  };
  popular: boolean;
  features: string[];
};

export function PricingCard({ product, price, popular, features }: PricingCardProps) {
  const { isAuthenticated } = useConvexAuth();
  const router = useRouter();
  const currentUser = useQuery(api.users.getCurrentUser);
  const createCheckoutSession = useAction(api.stripe.createCheckoutSession);
  const createCustomerPortalSession = useAction(api.stripe.createCustomerPortalSession);
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async () => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    setLoading(true);
    try {
      // If user has an active subscription, redirect to customer portal
      if (currentUser?.subscriptionStatus === "active") {
        const result = await createCustomerPortalSession();
        if (result?.url) {
          window.location.href = result.url;
        }
        return;
      }

      // Otherwise, create a new checkout session
      const result = await createCheckoutSession({ priceId: price.stripeId });
      if (result?.url) {
        window.location.href = result.url;
      }
    } catch (error) {
      console.error("Failed to create checkout session:", error);
      setLoading(false);
    }
  };

  const formatPrice = (unitAmount: number | undefined, currency: string) => {
    if (!unitAmount) return "$0";
    const amount = unitAmount / 100;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Card
      className={`w-full md:w-80 ${popular ? "border-main border-4" : ""}`}
    >
      <CardHeader>
        {popular && (
          <div className="text-xs font-heading uppercase text-main mb-2">
            Most Popular
          </div>
        )}
        <CardTitle>{product.name}</CardTitle>
        <CardDescription>
          {product.description || ""}
        </CardDescription>
        <div className="mt-4">
          <span className="text-4xl font-heading">
            {formatPrice(price.unitAmount, price.currency)}
          </span>
          {price.interval && (
            <span className="text-foreground/60">
              /{price.interval}
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {features.length > 0 ? (
          <ul className="space-y-3">
            {features.map((feature, index) => (
              <li key={index} className="flex items-start">
                <span className="mr-2">✓</span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-foreground/50">
            No features listed
          </p>
        )}
      </CardContent>
      <CardFooter>
        <Button
          className="w-full"
          variant={popular ? "default" : "neutral"}
          onClick={handleSubscribe}
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" />
              Loading...
            </>
          ) : (
            currentUser?.subscriptionStatus === "active" ? "Manage subscription" : "Get started"
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
