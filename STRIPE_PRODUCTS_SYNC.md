# Stripe Products Sync

This document explains how to use the automatic Stripe products sync feature in Convex Starter Kit.

## Overview

Instead of hardcoding pricing plans in your application, Convex Starter Kit automatically fetches products and prices from your Stripe account. This makes it easy to:

- Update pricing without code changes
- Add or remove products from Stripe dashboard
- Manage product features and metadata in one place
- Keep your pricing page in sync with Stripe

## How It Works

1. **Products are stored in Convex**: Products and prices from Stripe are synced to your Convex database
2. **Pricing page fetches from database**: The `/pricing` page displays products from the database
3. **Sync on demand**: Use the admin page to sync products whenever you make changes in Stripe

## Setting Up Products in Stripe

> **📘 Detailed Configuration Guide:** For a complete step-by-step guide on configuring Stripe products with metadata, features, and pricing, see **[STRIPE_CONFIG.md](./STRIPE_CONFIG.md)**

### Quick Setup

1. **Create Products** in [Stripe Dashboard → Products](https://dashboard.stripe.com/products)
2. **Add Metadata** for features and popular badge
3. **Sync Products** using the admin page

### Metadata Format

| Key | Value | Example |
|-----|-------|---------|
| `features` | JSON array of feature strings | `["Feature 1", "Feature 2", "Email support"]` |
| `popular` | `"true"` or `"false"` | `true` |

**Example metadata:**
```json
["Unlimited projects", "10 team members", "Priority support", "Advanced analytics"]
```

> **⚠️ Important:** Use double quotes (`"`) not single quotes (`'`) in the JSON array.

### 3. Sync Products to Your Database

After creating or updating products in Stripe:

1. Navigate to `/admin/sync-products` in your application
2. Click the **"Sync Products from Stripe"** button
3. Wait for the sync to complete
4. Your products will now appear on the `/pricing` page

## Pricing Page

The pricing page (`/pricing`) automatically displays all active products from your database. Each product shows:

- Product name and description
- Price (formatted based on currency)
- Billing interval (monthly, yearly, etc.)
- Features list (from metadata)
- "Most Popular" badge (if metadata `popular` is `"true"`)

## Manual Sync via Convex Dashboard

You can also sync products programmatically using the Convex dashboard:

1. Go to your Convex dashboard
2. Navigate to **Functions**
3. Find `stripe:syncStripeProducts`
4. Click **Run** with empty arguments `{}`

## Automated Syncing (Optional)

If you want to automatically sync products on a schedule, you can set up a Convex cron job:

1. Create a new file `convex/crons.ts`:

```typescript
import { cronJobs } from "convex/server";
import { api } from "./_generated/api";

const crons = cronJobs();

// Sync Stripe products every day at 2 AM UTC
crons.daily(
  "sync-stripe-products",
  { hourUTC: 2, minuteUTC: 0 },
  api.stripe.syncStripeProducts,
  {}
);

export default crons;
```

2. Deploy your Convex functions: `npx convex deploy`

## Troubleshooting

### Products not appearing

1. Check that products are **active** in Stripe
2. Verify your `STRIPE_SECRET_KEY` is set in Convex environment variables
3. Check the Convex logs for any sync errors
4. Try syncing again from `/admin/sync-products`

### Features not displaying

Make sure the `features` metadata in Stripe is:
- A valid JSON array
- Properly quoted (use `"` not `'`)
- Escaped if stored as a string: `"[\"Feature 1\", \"Feature 2\"]"`

### Prices not showing correctly

- Stripe prices are in cents (e.g., 999 = $9.99)
- Make sure the price is **active** in Stripe
- The app displays the lowest-priced option if multiple prices exist

## Example Stripe Product Setup

Here's a complete example of setting up three products:

### Product 1: Starter
- **Name:** Starter
- **Description:** Perfect for getting started
- **Price:** $9/month
- **Metadata:**
  - `features`: `["5 projects", "Basic support", "1 team member"]`
  - `popular`: `"false"`

### Product 2: Pro
- **Name:** Pro
- **Description:** For growing businesses
- **Price:** $29/month
- **Metadata:**
  - `features`: `["Unlimited projects", "Priority support", "10 team members", "Advanced analytics"]`
  - `popular`: `"true"`

### Product 3: Enterprise
- **Name:** Enterprise
- **Description:** For large organizations
- **Price:** $99/month
- **Metadata:**
  - `features`: `["Everything in Pro", "Dedicated account manager", "Unlimited team members", "Custom integrations"]`
  - `popular`: `"false"`

## Database Schema

The following tables store Stripe data:

### `stripeProducts`
- `stripeId`: Stripe product ID
- `name`: Product name
- `description`: Product description
- `active`: Whether the product is active
- `metadata`: JSON object with additional data

### `stripePrices`
- `stripeId`: Stripe price ID
- `productId`: Reference to stripeProducts
- `stripeProductId`: Stripe's product ID
- `active`: Whether the price is active
- `currency`: Price currency (e.g., "usd")
- `type`: "recurring" or "one_time"
- `unitAmount`: Price in cents
- `interval`: Billing interval ("month", "year", etc.)
- `intervalCount`: Number of intervals
- `trialPeriodDays`: Trial period length
- `metadata`: JSON object with additional data

## API Reference

### `api.stripe.syncStripeProducts`
Syncs products from Stripe to Convex database.

**Type:** Action
**Module:** `convex/stripe.ts`
**Arguments:** None
**Returns:** `{ success: boolean, productsCount: number, pricesCount: number }`

### `api.products.getActiveProducts`
Gets all active products with their prices.

**Type:** Query
**Module:** `convex/products.ts`
**Arguments:** None
**Returns:** Array of products with nested prices

## Security Notes

- The sync endpoint is an action and can be called by any authenticated user
- Consider adding admin-only protection to `/admin/sync-products`
- Stripe webhook secret should be kept secure in Convex environment variables
- Never expose your Stripe secret key in client-side code
