# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Convex Starter Kit is a Next.js 15 SaaS starter template with Convex as the backend/database and Stripe for payment processing. It uses a neobrutalism design system and Convex Auth for authentication.

Obs.: No need to run "npm run build" unless told to.

## Development Commands

### Running the Application
```bash
npm run dev          # Start Next.js dev server with Turbopack
npx convex dev       # Start Convex development server (run in separate terminal)
```

Both commands should run simultaneously during development.

### Building and Linting
```bash
npm run build        # Build production Next.js bundle with Turbopack
npm start            # Start production server
npm run lint         # Run ESLint
```

### Convex Deployment
```bash
npx convex deploy    # Deploy Convex functions to production
```

## Architecture

### Convex Backend Structure

The application uses Convex for both database and backend logic with the following key patterns:

**Authentication Flow**:
- Uses `@convex-dev/auth` with Password provider
- Session management extracts userId from session via `identity.subject.split("|")[1]`
- Protected queries/mutations check `ctx.auth.getUserIdentity()` first

**Database Tables** (convex/schema.ts):
- `users`: Extended with Stripe fields (stripeCustomerId, subscriptionStatus, subscriptionId, subscriptionPriceId, subscriptionEndDate)
- `payments`: Tracks Stripe checkout sessions and payment status
- `stripeProducts`: Stores synced Stripe products with metadata
- `stripePrices`: Stores synced Stripe prices linked to products
- Auth tables from `@convex-dev/auth/server`

**Key Convex Files**:
- `convex/auth.ts`: Convex Auth setup with Password provider
- `convex/http.ts`: HTTP routes including Stripe webhook at `/stripe/webhook`
- `convex/stripe.ts`: Stripe integration actions (`createCheckoutSession`, `createCustomerPortalSession`, `fulfillCheckout`, `syncStripeProducts`)
- `convex/products.ts`: Product queries and internal mutations (`getActiveProducts`, internal upsert operations)
- `convex/users.ts`: User queries and mutations with special pattern for session-to-userId resolution
- `convex/payments.ts`: Payment record management

### Frontend Structure

**App Router** (Next.js 15):
- Public routes: `/`, `/login`, `/signup`, `/forgot-password`, `/pricing`, `/privacy`, `/terms`
- Protected routes: `/dashboard`, `/settings`
- Layout wraps app with `ConvexClientProvider` (ConvexAuthProvider + ConvexReactClient)

**UI Components**: Neobrutalism design system in `components/ui/` with bold borders, shadows, and distinctive styling

### Authentication Patterns

When working with authenticated queries/mutations in Convex:

1. Get identity: `const identity = await ctx.auth.getUserIdentity()`
2. Extract sessionId: `const sessionId = identity.subject.split("|")[1] || identity.subject`
3. Get userId from session: Query the session document and access `session.userId`
4. Use userId for database operations

Example pattern used throughout:
```typescript
const identity = await ctx.auth.getUserIdentity();
const sessionId = identity.subject.split("|")[1] || identity.subject;
const session = await ctx.db.get(sessionId as any);
const userId = session.userId as Id<"users">;
```

### Stripe Integration

**Webhook Flow**:
1. Stripe sends webhooks to Convex HTTP endpoint `/stripe/webhook`
2. HTTP handler forwards to `internal.stripe.fulfillCheckout` action
3. Action handles: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`
4. Updates both `payments` and `users` tables accordingly

**Checkout Flow**:
- Actions in `convex/stripe.ts` use `"use node"` directive for Stripe SDK
- Creates checkout sessions with `client_reference_id` set to userId
- On completion, webhook updates user subscription data

## Convex Development Guidelines

### Function Syntax (CRITICAL)

**ALWAYS use the new function syntax** for all Convex functions:

```typescript
import { query, mutation, action } from "./_generated/server";
import { v } from "convex/values";

export const myQuery = query({
  args: { name: v.string() },
  returns: v.string(),
  handler: async (ctx, args) => {
    return "Hello " + args.name;
  },
});
```

**ALWAYS include both `args` and `returns` validators**. If a function doesn't return anything, use `returns: v.null()`.

### Function Registration

- Use `query`, `mutation`, `action` for **public** functions (exposed to public Internet)
- Use `internalQuery`, `internalMutation`, `internalAction` for **internal/private** functions
- Internal functions can only be called by other Convex functions
- Never expose sensitive operations as public functions

### Function Calling

- `ctx.runQuery()`: Call a query from query/mutation/action
- `ctx.runMutation()`: Call a mutation from mutation/action
- `ctx.runAction()`: Call an action from action
- Always pass a `FunctionReference` (from `api` or `internal` objects), NOT the function directly

Example:
```typescript
// Correct
const result: string = await ctx.runQuery(api.users.getUser, { userId });

// Wrong
const result = await ctx.runQuery(getUser, { userId });
```

When calling functions in the same file, add type annotations to avoid TypeScript circularity issues.

### Function References

- `api` object: References public functions (query/mutation/action)
- `internal` object: References internal functions (internalQuery/internalMutation/internalAction)
- File-based routing: `convex/users.ts` function `getCurrentUser` → `api.users.getCurrentUser`
- Nested files: `convex/messages/access.ts` function `check` → `api.messages.access.check`

### Query Best Practices

**DO NOT use `.filter()` in queries**. Instead:
1. Define an index in `convex/schema.ts`
2. Use `.withIndex()` in your query

```typescript
// Correct
const messages = await ctx.db
  .query("messages")
  .withIndex("by_channel", (q) => q.eq("channelId", channelId))
  .order("desc")
  .take(10);

// Wrong
const messages = await ctx.db
  .query("messages")
  .filter((q) => q.eq(q.field("channelId"), channelId))
  .take(10);
```

Other query rules:
- Use `.unique()` to get a single document (throws if multiple matches)
- Queries don't support `.delete()` - use `.collect()` then iterate with `ctx.db.delete(row._id)`
- Default order is ascending `_creationTime`; use `.order("desc")` for descending

### Action Guidelines

- **ALWAYS add `"use node";` at the top** of files with Node.js built-in modules (like Stripe SDK)
- **Never use `ctx.db` inside actions** - actions don't have direct database access
- Use `ctx.runQuery()` and `ctx.runMutation()` to interact with the database
- Minimize calls from actions to queries/mutations to avoid race conditions

### Schema Guidelines

- Define all schemas in `convex/schema.ts`
- Index naming: Include all index fields in the name
  - Example: Index on `["field1", "field2"]` → name it `"by_field1_and_field2"`
- Index fields must be queried in the order they're defined
- System fields (`_id`, `_creationTime`) are automatically added to all tables

### TypeScript Guidelines

- Use `Id<"tableName">` type from `./_generated/dataModel` for document IDs
- Be strict with ID types: Use `Id<"users">` not `string` for user IDs
- Use `as const` for string literals in discriminated unions
- Always specify types: `const array: Array<T> = [...]` and `const record: Record<K, V> = {...}`

### Validators

Common validators:
- `v.id("tableName")`: Document ID
- `v.null()`: Null value (use instead of `undefined`)
- `v.string()`, `v.number()`, `v.boolean()`
- `v.array(itemValidator)`
- `v.object({ field: validator })`
- `v.record(keyValidator, valueValidator)`: For dynamic keys
- `v.union(v.literal("a"), v.literal("b"))`: Discriminated unions
- `v.optional(validator)`: Optional fields

## Environment Variables

Required in `.env.local`:
- `NEXT_PUBLIC_CONVEX_URL`: From Convex dashboard
- `NEXT_PUBLIC_APP_URL`: App URL for Stripe redirects (http://localhost:3000 for dev)

Required in Convex dashboard (Settings → Environment Variables):
- `STRIPE_SECRET_KEY`: Stripe API key
- `STRIPE_WEBHOOK_SECRET`: Stripe webhook signing secret
- `CONVEX_SITE_URL`: Auto-set by Convex

## Stripe Setup Notes

- Webhook endpoint: `https://YOUR_CONVEX_SITE.convex.site/stripe/webhook`
- Local testing: Use `stripe listen --forward-to https://YOUR_CONVEX_SITE.convex.site/stripe/webhook`
- **Products are automatically synced from Stripe** - see STRIPE_PRODUCTS_SYNC.md for details
- To sync products: Navigate to `/admin/sync-products` and click "Sync Products from Stripe"
- Product features and "popular" badge are configured via Stripe product metadata
- No need to hardcode pricing plans - they come directly from Stripe!

## TypeScript Configuration

- Path alias: `@/*` maps to project root
- Target: ES2017
- Strict mode enabled
