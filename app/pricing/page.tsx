import { PricingCard } from "@/components/pricing-card";
import { api } from "../../convex/_generated/api";
import { fetchQuery } from "convex/nextjs";

// Helper function to get features from metadata
function getFeatures(metadata: any): string[] {
  if (!metadata || !metadata.features) return [];
  try {
    if (typeof metadata.features === "string") {
      return JSON.parse(metadata.features);
    }
    if (Array.isArray(metadata.features)) {
      return metadata.features;
    }
    return [];
  } catch {
    return [];
  }
}

// Helper function to check if product is marked as popular
function isPopular(metadata: any): boolean {
  return metadata?.popular === "true" || metadata?.popular === true;
}

export default async function PricingPage() {
  // Fetch products on the server - no loading state!
  const products = await fetchQuery(api.products.getActiveProducts);

  return (
    <div className="p-4 py-16">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-heading mb-4">Choose your plan</h1>
          <p className="text-lg text-foreground/70">
            Select the perfect plan for your needs
          </p>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-lg text-foreground/70">
              No pricing plans available at the moment.
            </p>
            <p className="text-sm text-foreground/50 mt-2">
              Please check back later or contact support.
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap justify-center gap-8">
            {products.map((product) => {
              // Get the first price (they're sorted by amount)
              const price = product.prices[0];
              if (!price) return null;

              const features = getFeatures(product.metadata);
              const popular = isPopular(product.metadata);

              return (
                <PricingCard
                  key={product._id}
                  product={product}
                  price={price}
                  popular={popular}
                  features={features}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
