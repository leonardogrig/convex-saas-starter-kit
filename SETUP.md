# Setup Guide

Follow these steps to get your SaaS app up and running.

## 1. Install Dependencies

```bash
npm install
```

## 2. Set Up Convex

### Create Convex Project
1. Go to https://dashboard.convex.dev
2. Create a new project
3. Run in your terminal:
```bash
npx convex dev
```
4. Follow the prompts to link your project
5. Copy the `NEXT_PUBLIC_CONVEX_URL` from the terminal output

### Add to .env.local
Create a `.env.local` file and add:
```
NEXT_PUBLIC_CONVEX_URL=https://your-convex-url.convex.cloud
```

### Add Environment Variables to Convex
Go to your Convex dashboard → Settings → Environment Variables and add:
- `STRIPE_SECRET_KEY` (get from Stripe dashboard)
- `STRIPE_WEBHOOK_SECRET` (get from Stripe webhooks)
- `NEXT_PUBLIC_APP_URL` (e.g., http://localhost:3000 for dev)

## 3. Set Up Stripe

### Get API Keys
1. Go to https://dashboard.stripe.com/apikeys
2. Copy your secret key (starts with `sk_test_` for testing)
3. Add to Convex environment variables (see above)

### Create Products and Prices
1. Go to https://dashboard.stripe.com/products
2. Create 3 products (Starter, Pro, Enterprise)
3. Add prices to each product (e.g., $9/month, $29/month, $99/month)
4. Copy the price IDs (start with `price_`)
5. Update `app/pricing/page.tsx` with your actual price IDs:
```typescript
const pricingPlans = [
  {
    // ...
    priceId: "price_YOUR_ACTUAL_STRIPE_PRICE_ID", // Replace this
  },
  // ...
];
```

### Set Up Webhooks

#### For Production
1. Go to https://dashboard.stripe.com/webhooks
2. Click "Add endpoint"
3. Enter URL: `https://YOUR_CONVEX_SITE.convex.site/stripe/webhook`
4. Select events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
5. Copy the webhook signing secret
6. Add to Convex environment variables

#### For Local Testing
```bash
# Install Stripe CLI: https://stripe.com/docs/stripe-cli
stripe login

# Forward webhooks to your Convex site
stripe listen --forward-to https://YOUR_CONVEX_SITE.convex.site/stripe/webhook

# Copy the webhook signing secret from the output
# Add to Convex environment variables
```

## 4. Run the App

```bash
npm run dev
```

Open http://localhost:3000

## 5. Test the Flow

1. Sign up at http://localhost:3000/signup
2. Go to http://localhost:3000/pricing
3. Click on a plan to test Stripe checkout
4. Use test card: `4242 4242 4242 4242` (any future date, any CVC)
5. After successful payment, check your dashboard

## Environment Variables Reference

### .env.local
```bash
NEXT_PUBLIC_CONVEX_URL=https://your-convex-url.convex.cloud
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Convex Dashboard (Settings → Environment Variables)
```bash
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Troubleshooting

### Webhooks not working
- Make sure your Convex deployment is running (`npx convex dev`)
- Check that webhook URL matches your Convex site URL
- Verify webhook secret is correct in Convex env vars
- Check Stripe webhook logs in dashboard

### Authentication issues
- Clear cookies and try again
- Check browser console for errors
- Verify Convex is running (`npx convex dev`)

### Pricing page not loading
- Make sure you've updated the price IDs in `app/pricing/page.tsx`
- Verify Stripe keys are correct

## Next Steps

1. Customize the landing page at `app/page.tsx`
2. Add your business logic in the dashboard
3. Update pricing plans and features
4. Customize the design (colors, fonts, etc.)
5. Add more features to your app
6. Deploy to production (see README.md)
