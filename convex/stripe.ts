"use node";
import { v } from "convex/values";
import { action, internalAction } from "./_generated/server";
import { internal } from "./_generated/api";
import Stripe from "stripe";

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2025-09-30.clover",
  });
}

export const createCheckoutSession = action({
  args: {
    priceId: v.string(),
  },
  returns: v.union(v.object({ url: v.string() }), v.null()),
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    // With Convex Auth, the tokenIdentifier points to a session
    const sessionId = identity.subject.split("|")[1] || identity.subject;

    // We need to call an internal query to get the userId from session
    const userId = await ctx.runQuery(internal.users.getUserIdFromSession, {
      sessionId: sessionId,
    });

    if (!userId) {
      throw new Error("User not found");
    }

    const user = await ctx.runQuery(internal.users.getUser, {
      userId: userId,
    });

    if (!user) {
      throw new Error("User not found");
    }

    const domain = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const stripe = getStripe();

    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [
        {
          price: args.priceId,
          quantity: 1,
        },
      ],
      success_url: `${domain}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${domain}/pricing`,
      client_reference_id: userId,
    };

    // Use existing customer if available, otherwise use email to create new customer
    if (user.stripeCustomerId) {
      sessionParams.customer = user.stripeCustomerId;
    } else if (user.email) {
      sessionParams.customer_email = user.email;
    }

    const session = await stripe.checkout.sessions.create(sessionParams);

    // Record the payment intent
    await ctx.runMutation(internal.payments.createPayment, {
      userId: userId,
      stripeSessionId: session.id,
      amount: 0, // Will be updated when webhook fires
      currency: "usd",
      status: "pending",
      priceId: args.priceId,
    });

    if (!session.url) {
      return null;
    }

    return { url: session.url };
  },
});

export const createCustomerPortalSession = action({
  args: {},
  returns: v.union(v.object({ url: v.string() }), v.null()),
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    // With Convex Auth, the tokenIdentifier points to a session
    const sessionId = identity.subject.split("|")[1] || identity.subject;

    const userId = await ctx.runQuery(internal.users.getUserIdFromSession, {
      sessionId: sessionId,
    });

    if (!userId) {
      throw new Error("User not found");
    }

    const user = await ctx.runQuery(internal.users.getUser, {
      userId: userId,
    });

    if (!user || !user.stripeCustomerId) {
      throw new Error("No Stripe customer found");
    }

    const domain = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const stripe = getStripe();

    const session = await stripe.billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: `${domain}/settings`,
    });

    if (!session.url) {
      return null;
    }

    return { url: session.url };
  },
});

export const fulfillCheckout = internalAction({
  args: {
    signature: v.string(),
    payload: v.string(),
  },
  returns: v.object({ success: v.boolean() }),
  handler: async (ctx, args) => {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;
    const stripe = getStripe();

    try {
      const event = stripe.webhooks.constructEvent(
        args.payload,
        args.signature,
        webhookSecret
      );

      switch (event.type) {
        case "checkout.session.completed": {
          const session = event.data.object as Stripe.Checkout.Session;
          const userId = session.client_reference_id;

          if (!userId) {
            console.error("No client_reference_id in session");
            return { success: false };
          }

          // Update payment status
          await ctx.runMutation(internal.payments.updatePaymentStatus, {
            stripeSessionId: session.id,
            status: "completed",
            amount: session.amount_total || 0,
          });

          // Update user subscription
          if (session.subscription) {
            const subscription = await stripe.subscriptions.retrieve(
              session.subscription as string
            );

            // @ts-ignore - current_period_end exists on Stripe Subscription
            const periodEnd: number = subscription.current_period_end;

            await ctx.runMutation(internal.users.updateSubscription, {
              userId,
              stripeCustomerId: session.customer as string,
              subscriptionId: subscription.id,
              subscriptionStatus: subscription.status as any,
              subscriptionPriceId: subscription.items.data[0].price.id,
              subscriptionEndDate: periodEnd * 1000,
            });
          }

          break;
        }

        case "customer.subscription.updated":
        case "customer.subscription.deleted": {
          const subscription = event.data.object as Stripe.Subscription;
          const stripeCustomerId = subscription.customer as string;

          // @ts-ignore - current_period_end exists on Stripe Subscription
          const periodEnd: number = subscription.current_period_end;

          await ctx.runMutation(internal.users.updateSubscriptionByCustomerId, {
            stripeCustomerId,
            subscriptionStatus: subscription.status as any,
            subscriptionEndDate: periodEnd * 1000,
          });

          break;
        }

        default:
          // These events are informational and don't require action
          const knownEvents = [
            "customer.created",
            "customer.updated",
            "customer.subscription.created",
            "payment_method.attached",
            "payment_intent.created",
            "payment_intent.succeeded",
            "charge.succeeded",
            "invoice.created",
            "invoice.finalized",
            "invoice.paid",
            "invoice.payment_succeeded",
            "invoice_payment.paid",
            "billing_portal.session.created",
          ];

          if (!knownEvents.includes(event.type)) {
            console.log(`Unhandled event type: ${event.type}`);
          }
      }

      return { success: true };
    } catch (err) {
      console.error("Stripe webhook error:", err);
      return { success: false };
    }
  },
});

/**
 * Action to sync products and prices from Stripe to Convex database
 * This should be called periodically or when products are updated in Stripe
 */
export const syncStripeProducts = action({
  args: {},
  returns: v.object({
    success: v.boolean(),
    productsCount: v.number(),
    pricesCount: v.number()
  }),
  handler: async (ctx): Promise<{ success: boolean; productsCount: number; pricesCount: number }> => {
    try {
      console.log("🔄 Syncing products from Stripe...");
      const stripe = getStripe();

      // Fetch all active products from Stripe
      const products = await stripe.products.list({
        active: true,
        expand: ["data.default_price"],
      });

      console.log(`📦 Found ${products.data.length} active products in Stripe`);

      // Fetch all active prices
      const prices = await stripe.prices.list({
        active: true,
      });

      console.log(`💰 Found ${prices.data.length} active prices in Stripe`);

      // Group prices by product
      const pricesByProduct: Record<string, Stripe.Price[]> = {};
      for (const price of prices.data) {
        const productId = typeof price.product === "string" ? price.product : price.product.id;
        if (!pricesByProduct[productId]) {
          pricesByProduct[productId] = [];
        }
        pricesByProduct[productId].push(price);
      }

      // Mark all existing products and prices as inactive
      await ctx.runMutation(internal.products.markAllInactive, {});

      let syncedProducts = 0;
      let syncedPrices = 0;

      // Process each product
      for (const product of products.data) {
        // Upsert the product
        const productId = await ctx.runMutation(internal.products.upsertProduct, {
          stripeId: product.id,
          name: product.name,
          description: product.description || undefined,
          active: product.active,
          metadata: product.metadata || {},
        });

        syncedProducts++;
        console.log(`📦 Synced product: ${product.name}`);

        // Process prices for this product
        const productPrices = pricesByProduct[product.id] || [];
        for (const price of productPrices) {
          await ctx.runMutation(internal.products.upsertPrice, {
            stripeId: price.id,
            productId: productId,
            stripeProductId: product.id,
            active: price.active,
            currency: price.currency,
            type: price.type,
            unitAmount: price.unit_amount || undefined,
            interval: price.recurring?.interval || undefined,
            intervalCount: price.recurring?.interval_count || undefined,
            trialPeriodDays: price.recurring?.trial_period_days || undefined,
            metadata: price.metadata || {},
          });

          syncedPrices++;
          console.log(
            `💰 Synced price: ${price.id} (${price.unit_amount ? price.unit_amount / 100 : 0} ${price.currency.toUpperCase()})`
          );
        }
      }

      console.log("🎉 Stripe product sync completed successfully!");
      return { success: true, productsCount: syncedProducts, pricesCount: syncedPrices };
    } catch (error) {
      console.error("❌ Failed to sync Stripe products:", error);
      return { success: false, productsCount: 0, pricesCount: 0 };
    }
  },
});
