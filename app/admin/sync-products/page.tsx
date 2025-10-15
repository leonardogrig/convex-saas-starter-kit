"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAction, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useState } from "react";

export default function SyncProductsPage() {
  const syncProducts = useAction(api.stripe.syncStripeProducts);
  const products = useQuery(api.products.getActiveProducts);

  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<{
    success: boolean;
    productsCount: number;
    pricesCount: number;
  } | null>(null);

  const handleSync = async () => {
    setSyncing(true);
    setSyncResult(null);
    try {
      const result = await syncProducts({});
      setSyncResult(result);
    } catch (error) {
      console.error("Sync failed:", error);
      setSyncResult({ success: false, productsCount: 0, pricesCount: 0 });
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="p-4 py-16">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-heading mb-4">Sync Stripe Products</h1>
          <p className="text-lg text-foreground/70">
            Sync products and prices from your Stripe account to the database.
          </p>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Sync Products</CardTitle>
            <CardDescription>
              Click the button below to fetch the latest products and prices from Stripe.
              This will update your product catalog.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={handleSync}
              disabled={syncing}
              className="w-full md:w-auto"
            >
              {syncing ? "Syncing..." : "Sync Products from Stripe"}
            </Button>

            {syncResult && (
              <div
                className={`p-4 rounded-md border ${
                  syncResult.success
                    ? "bg-green-50 border-green-200"
                    : "bg-red-50 border-red-200"
                }`}
              >
                {syncResult.success ? (
                  <div>
                    <p className="font-heading text-green-800">Sync Successful!</p>
                    <p className="text-sm text-green-700 mt-1">
                      Synced {syncResult.productsCount} products and{" "}
                      {syncResult.pricesCount} prices.
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="font-heading text-red-800">Sync Failed</p>
                    <p className="text-sm text-red-700 mt-1">
                      Please check your Stripe configuration and try again.
                    </p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Current Products</CardTitle>
            <CardDescription>
              Products currently available in your database
            </CardDescription>
          </CardHeader>
          <CardContent>
            {products === undefined ? (
              <p className="text-foreground/70">Loading products...</p>
            ) : products.length === 0 ? (
              <p className="text-foreground/70">
                No products found. Click the sync button above to fetch products from Stripe.
              </p>
            ) : (
              <div className="space-y-4">
                {products.map((product) => (
                  <div
                    key={product._id}
                    className="border rounded-md p-4"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-heading text-lg">{product.name}</h3>
                        {product.description && (
                          <p className="text-sm text-foreground/70">
                            {product.description}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        {product.prices.map((price) => (
                          <div key={price._id} className="text-sm">
                            <span className="font-heading">
                              {price.unitAmount
                                ? `${(price.unitAmount / 100).toFixed(2)} ${price.currency.toUpperCase()}`
                                : "Free"}
                            </span>
                            {price.interval && (
                              <span className="text-foreground/60">
                                {" "}
                                / {price.interval}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="mt-2 text-xs text-foreground/50">
                      Stripe ID: {product.stripeId}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
