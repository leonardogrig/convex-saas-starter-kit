import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

const schema = defineSchema({
  ...authTables,

  users: defineTable({
    name: v.optional(v.string()),
    image: v.optional(v.string()),
    email: v.optional(v.string()),
    emailVerificationTime: v.optional(v.number()),
    phone: v.optional(v.string()),
    phoneVerificationTime: v.optional(v.number()),
    isAnonymous: v.optional(v.boolean()),
    // Stripe customer ID
    stripeCustomerId: v.optional(v.string()),
    // Subscription status
    subscriptionStatus: v.optional(v.union(
      v.literal("active"),
      v.literal("canceled"),
      v.literal("past_due"),
      v.literal("trialing")
    )),
    subscriptionId: v.optional(v.string()),
    subscriptionPriceId: v.optional(v.string()),
    subscriptionEndDate: v.optional(v.number()),
  }).index("email", ["email"]).index("stripeCustomerId", ["stripeCustomerId"]),

  payments: defineTable({
    userId: v.id("users"),
    stripeSessionId: v.string(),
    amount: v.number(),
    currency: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("completed"),
      v.literal("failed"),
      v.literal("canceled")
    ),
    priceId: v.string(),
  })
    .index("userId", ["userId"])
    .index("stripeSessionId", ["stripeSessionId"]),

  stripeProducts: defineTable({
    stripeId: v.string(), // Stripe product ID
    name: v.string(),
    description: v.optional(v.string()),
    active: v.boolean(),
    metadata: v.any(), // JSON metadata from Stripe
  }).index("stripeId", ["stripeId"]).index("active", ["active"]),

  stripePrices: defineTable({
    stripeId: v.string(), // Stripe price ID
    productId: v.id("stripeProducts"), // Reference to stripeProducts table
    stripeProductId: v.string(), // Stripe's product ID for reference
    active: v.boolean(),
    currency: v.string(),
    type: v.string(), // "one_time" or "recurring"
    unitAmount: v.optional(v.number()), // Amount in cents
    interval: v.optional(v.string()), // "month", "year", etc.
    intervalCount: v.optional(v.number()),
    trialPeriodDays: v.optional(v.number()),
    metadata: v.any(), // JSON metadata from Stripe
  }).index("stripeId", ["stripeId"])
    .index("productId", ["productId"])
    .index("active", ["active"])
    .index("by_product_and_active", ["stripeProductId", "active"]),
});

export default schema;
