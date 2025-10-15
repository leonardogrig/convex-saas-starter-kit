# Convex Starter Kit

A modern SaaS starter template built with Next.js, Convex, and Stripe.

## Features

- 🔐 Authentication with Convex Auth (email/password)
- 💳 Stripe integration for subscriptions
- 🎨 Neobrutalism design system
- 📱 Fully responsive
- ⚡ Real-time updates with Convex

## Getting Started

### Prerequisites

- Node.js 20+
- npm or pnpm
- Convex account
- Stripe account

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd convex-starter-kit
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` and add your environment variables (see `.env.example` for details).

### Convex Setup

1. Create a Convex project at https://dashboard.convex.dev
2. Run Convex dev:
```bash
npx convex dev
```
3. Copy the `NEXT_PUBLIC_CONVEX_URL` from the output and add it to `.env.local`

### Stripe Setup

1. Get your Stripe API keys from https://dashboard.stripe.com/apikeys
2. Create your pricing plans in Stripe and copy the price IDs
3. Update the price IDs in `app/pricing/page.tsx`
4. Set up a webhook endpoint:
   - For production: Point to `https://YOUR_CONVEX_SITE.convex.site/stripe/webhook`
   - For local testing: Use Stripe CLI:
     ```bash
     stripe listen --forward-to https://YOUR_CONVEX_SITE.convex.site/stripe/webhook
     ```
5. Copy the webhook secret to `.env.local`
6. Add environment variables in Convex dashboard:
   - Go to Settings → Environment Variables
   - Add `STRIPE_SECRET_KEY`
   - Add `STRIPE_WEBHOOK_SECRET`
   - Add `NEXT_PUBLIC_APP_URL`

### Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── app/
│   ├── login/          # Login page
│   ├── signup/         # Signup page
│   ├── forgot-password/ # Password reset page
│   ├── pricing/        # Pricing page with Stripe integration
│   ├── dashboard/      # Protected dashboard (requires auth)
│   ├── settings/       # User settings (profile, subscription)
│   ├── privacy/        # Privacy policy
│   └── terms/          # Terms of service
├── components/
│   └── ui/            # Neobrutalism UI components
├── convex/
│   ├── auth.ts        # Convex Auth configuration
│   ├── http.ts        # HTTP routes (webhooks)
│   ├── schema.ts      # Database schema
│   ├── stripe.ts      # Stripe integration
│   └── users.ts       # User queries and mutations
└── lib/
    └── utils.ts       # Utility functions
```

## Pages

- `/` - Landing page (to be implemented)
- `/login` - User login
- `/signup` - User registration
- `/forgot-password` - Password reset
- `/pricing` - Subscription plans
- `/dashboard` - Main app (protected)
- `/settings` - User profile and subscription management (protected)
- `/privacy` - Privacy policy
- `/terms` - Terms of service

## Authentication

The app uses Convex Auth for authentication. Users can:
- Sign up with email and password
- Log in
- Reset password (to be fully implemented)

Protected routes automatically redirect unauthenticated users to `/login`.

## Stripe Integration

The app supports:
- Subscription checkout
- Customer portal for managing subscriptions
- Webhook handling for payment events
- Multiple pricing tiers

## Deployment

### Deploy to Vercel

```bash
npm run build
# Follow Vercel deployment instructions
```

Don't forget to:
1. Add environment variables in Vercel dashboard
2. Deploy your Convex project: `npx convex deploy`
3. Update the Stripe webhook URL to point to your production Convex URL

## License

MIT
