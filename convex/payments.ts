import { v } from "convex/values";
import { internalMutation } from "./_generated/server";
import { Id } from "./_generated/dataModel";

export const createPayment = internalMutation({
  args: {
    userId: v.string(),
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
  },
  returns: v.id("payments"),
  handler: async (ctx, args) => {
    return await ctx.db.insert("payments", {
      userId: args.userId as Id<"users">,
      stripeSessionId: args.stripeSessionId,
      amount: args.amount,
      currency: args.currency,
      status: args.status,
      priceId: args.priceId,
    });
  },
});

export const updatePaymentStatus = internalMutation({
  args: {
    stripeSessionId: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("completed"),
      v.literal("failed"),
      v.literal("canceled")
    ),
    amount: v.number(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const payment = await ctx.db
      .query("payments")
      .withIndex("stripeSessionId", (q) =>
        q.eq("stripeSessionId", args.stripeSessionId)
      )
      .first();

    if (payment) {
      await ctx.db.patch(payment._id, {
        status: args.status,
        amount: args.amount,
      });
    }

    return null;
  },
});
