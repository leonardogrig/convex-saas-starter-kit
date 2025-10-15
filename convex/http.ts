import { httpRouter } from "convex/server";
import { auth } from "./auth";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";

const http = httpRouter();

// Auth routes
auth.addHttpRoutes(http);

// Stripe webhook handler
http.route({
  path: "/stripe/webhook",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const signature = request.headers.get("stripe-signature");
    if (!signature) {
      return new Response("No signature", { status: 400 });
    }

    const result = await ctx.runAction(internal.stripe.fulfillCheckout, {
      signature,
      payload: await request.text(),
    });

    return result.success
      ? new Response(null, { status: 200 })
      : new Response("Webhook Error", { status: 400 });
  }),
});

export default http;
