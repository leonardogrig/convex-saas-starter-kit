import { v } from "convex/values";
import { internalMutation, query } from "./_generated/server";
import { Id } from "./_generated/dataModel";

/**
 * Internal mutation to mark all products and prices as inactive
 */
export const markAllInactive = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    // Get all products
    const products = await ctx.db.query("stripeProducts").collect();
    for (const product of products) {
      await ctx.db.patch(product._id, { active: false });
    }

    // Get all prices
    const prices = await ctx.db.query("stripePrices").collect();
    for (const price of prices) {
      await ctx.db.patch(price._id, { active: false });
    }

    return null;
  },
});

/**
 * Internal mutation to upsert a product
 */
export const upsertProduct = internalMutation({
  args: {
    stripeId: v.string(),
    name: v.string(),
    description: v.optional(v.string()),
    active: v.boolean(),
    metadata: v.any(),
  },
  returns: v.id("stripeProducts"),
  handler: async (ctx, args): Promise<Id<"stripeProducts">> => {
    // Check if product exists
    const existing = await ctx.db
      .query("stripeProducts")
      .withIndex("stripeId", (q) => q.eq("stripeId", args.stripeId))
      .unique();

    if (existing) {
      // Update existing product
      await ctx.db.patch(existing._id, {
        name: args.name,
        description: args.description,
        active: args.active,
        metadata: args.metadata,
      });
      return existing._id;
    } else {
      // Create new product
      const id: Id<"stripeProducts"> = await ctx.db.insert("stripeProducts", {
        stripeId: args.stripeId,
        name: args.name,
        description: args.description,
        active: args.active,
        metadata: args.metadata,
      });
      return id;
    }
  },
});

/**
 * Internal mutation to upsert a price
 */
export const upsertPrice = internalMutation({
  args: {
    stripeId: v.string(),
    productId: v.id("stripeProducts"),
    stripeProductId: v.string(),
    active: v.boolean(),
    currency: v.string(),
    type: v.string(),
    unitAmount: v.optional(v.number()),
    interval: v.optional(v.string()),
    intervalCount: v.optional(v.number()),
    trialPeriodDays: v.optional(v.number()),
    metadata: v.any(),
  },
  returns: v.id("stripePrices"),
  handler: async (ctx, args): Promise<Id<"stripePrices">> => {
    // Check if price exists
    const existing = await ctx.db
      .query("stripePrices")
      .withIndex("stripeId", (q) => q.eq("stripeId", args.stripeId))
      .unique();

    if (existing) {
      // Update existing price
      await ctx.db.patch(existing._id, {
        productId: args.productId,
        stripeProductId: args.stripeProductId,
        active: args.active,
        currency: args.currency,
        type: args.type,
        unitAmount: args.unitAmount,
        interval: args.interval,
        intervalCount: args.intervalCount,
        trialPeriodDays: args.trialPeriodDays,
        metadata: args.metadata,
      });
      return existing._id;
    } else {
      // Create new price
      const id: Id<"stripePrices"> = await ctx.db.insert("stripePrices", {
        stripeId: args.stripeId,
        productId: args.productId,
        stripeProductId: args.stripeProductId,
        active: args.active,
        currency: args.currency,
        type: args.type,
        unitAmount: args.unitAmount,
        interval: args.interval,
        intervalCount: args.intervalCount,
        trialPeriodDays: args.trialPeriodDays,
        metadata: args.metadata,
      });
      return id;
    }
  },
});

/**
 * Query to get all active products with their prices
 */
export const getActiveProducts = query({
  args: {},
  returns: v.array(v.object({
    _id: v.id("stripeProducts"),
    _creationTime: v.number(),
    stripeId: v.string(),
    name: v.string(),
    description: v.optional(v.string()),
    active: v.boolean(),
    metadata: v.any(),
    prices: v.array(v.object({
      _id: v.id("stripePrices"),
      _creationTime: v.number(),
      stripeId: v.string(),
      productId: v.id("stripeProducts"),
      stripeProductId: v.string(),
      active: v.boolean(),
      currency: v.string(),
      type: v.string(),
      unitAmount: v.optional(v.number()),
      interval: v.optional(v.string()),
      intervalCount: v.optional(v.number()),
      trialPeriodDays: v.optional(v.number()),
      metadata: v.any(),
    })),
  })),
  handler: async (ctx) => {
    // Get all active products
    const products = await ctx.db
      .query("stripeProducts")
      .withIndex("active", (q) => q.eq("active", true))
      .collect();

    // For each product, get its active prices
    const productsWithPrices = await Promise.all(
      products.map(async (product) => {
        const prices = await ctx.db
          .query("stripePrices")
          .withIndex("by_product_and_active", (q) =>
            q.eq("stripeProductId", product.stripeId).eq("active", true)
          )
          .collect();

        return {
          ...product,
          prices: prices.sort((a, b) => (a.unitAmount || 0) - (b.unitAmount || 0)),
        };
      })
    );

    return productsWithPrices;
  },
});
