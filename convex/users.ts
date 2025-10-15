import { v } from "convex/values";
import { internalMutation, internalQuery, mutation, query } from "./_generated/server";
import { Id } from "./_generated/dataModel";

export const getUserIdFromSession = internalQuery({
  args: {
    sessionId: v.string(),
  },
  returns: v.union(v.string(), v.null()),
  handler: async (ctx, args) => {
    const session = await ctx.db.get(args.sessionId as any);
    if (!session || !("userId" in session)) {
      return null;
    }
    return session.userId as string;
  },
});

export const getUser = internalQuery({
  args: {
    userId: v.string(),
  },
  returns: v.union(
    v.object({
      _id: v.id("users"),
      _creationTime: v.number(),
      name: v.optional(v.string()),
      email: v.optional(v.string()),
      image: v.optional(v.string()),
      emailVerificationTime: v.optional(v.number()),
      phone: v.optional(v.string()),
      phoneVerificationTime: v.optional(v.number()),
      isAnonymous: v.optional(v.boolean()),
      stripeCustomerId: v.optional(v.string()),
      subscriptionStatus: v.optional(
        v.union(
          v.literal("active"),
          v.literal("canceled"),
          v.literal("past_due"),
          v.literal("trialing")
        )
      ),
      subscriptionId: v.optional(v.string()),
      subscriptionPriceId: v.optional(v.string()),
      subscriptionEndDate: v.optional(v.number()),
    }),
    v.null()
  ),
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId as Id<"users">);
    return user;
  },
});

export const getCurrentUser = query({
  args: {},
  returns: v.union(
    v.object({
      _id: v.id("users"),
      _creationTime: v.number(),
      name: v.optional(v.string()),
      email: v.optional(v.string()),
      image: v.optional(v.string()),
      emailVerificationTime: v.optional(v.number()),
      phone: v.optional(v.string()),
      phoneVerificationTime: v.optional(v.number()),
      isAnonymous: v.optional(v.boolean()),
      stripeCustomerId: v.optional(v.string()),
      subscriptionStatus: v.optional(
        v.union(
          v.literal("active"),
          v.literal("canceled"),
          v.literal("past_due"),
          v.literal("trialing")
        )
      ),
      subscriptionId: v.optional(v.string()),
      subscriptionPriceId: v.optional(v.string()),
      subscriptionEndDate: v.optional(v.number()),
    }),
    v.null()
  ),
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return null;
    }

    // With Convex Auth, the tokenIdentifier points to a session
    // We need to get the session and extract the userId
    const sessionId = identity.subject.split("|")[1] || identity.subject;

    // Get the session to find the userId
    const session = await ctx.db.get(sessionId as any);
    if (!session || !("userId" in session)) {
      return null;
    }

    const user = await ctx.db.get(session.userId as Id<"users">);
    return user;
  },
});

export const updateProfile = mutation({
  args: {
    name: v.optional(v.string()),
    image: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    // With Convex Auth, the tokenIdentifier points to a session
    const sessionId = identity.subject.split("|")[1] || identity.subject;

    // Get the session to find the userId
    const session = await ctx.db.get(sessionId as any);
    if (!session || !("userId" in session)) {
      throw new Error("Session not found");
    }

    await ctx.db.patch(session.userId as Id<"users">, {
      name: args.name,
      image: args.image,
    });

    return null;
  },
});

export const updateSubscription = internalMutation({
  args: {
    userId: v.string(),
    stripeCustomerId: v.string(),
    subscriptionId: v.string(),
    subscriptionStatus: v.union(
      v.literal("active"),
      v.literal("canceled"),
      v.literal("past_due"),
      v.literal("trialing")
    ),
    subscriptionPriceId: v.string(),
    subscriptionEndDate: v.number(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.patch(args.userId as Id<"users">, {
      stripeCustomerId: args.stripeCustomerId,
      subscriptionId: args.subscriptionId,
      subscriptionStatus: args.subscriptionStatus,
      subscriptionPriceId: args.subscriptionPriceId,
      subscriptionEndDate: args.subscriptionEndDate,
    });

    return null;
  },
});

export const updateSubscriptionByCustomerId = internalMutation({
  args: {
    stripeCustomerId: v.string(),
    subscriptionStatus: v.union(
      v.literal("active"),
      v.literal("canceled"),
      v.literal("past_due"),
      v.literal("trialing")
    ),
    subscriptionEndDate: v.number(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("stripeCustomerId", (q) =>
        q.eq("stripeCustomerId", args.stripeCustomerId)
      )
      .first();

    if (user) {
      await ctx.db.patch(user._id, {
        subscriptionStatus: args.subscriptionStatus,
        subscriptionEndDate: args.subscriptionEndDate,
      });
    }

    return null;
  },
});
