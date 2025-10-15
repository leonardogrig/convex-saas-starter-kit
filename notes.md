# Development Notes

## Fixing Pricing Page Loading State (2025-10-08)

### Problem
Pricing page showed "loading..." on every page refresh, even though pricing data should be static and only change when manually synced from `/admin/sync-products`.

### Failed Approaches
1. ❌ React state caching - Resets on page refresh
2. ❌ localStorage caching - User rejected (antipattern for static data)
3. ❌ Removing loading state from client component - Still shows undefined during initial mount

### Successful Solution
**Convert to Server Component with `fetchQuery`**

1. Created client component `components/pricing-card.tsx` for interactive subscribe button
2. Converted `app/pricing/page.tsx` to async Server Component
3. Used `fetchQuery(api.products.getActiveProducts)` to fetch data on server
4. Data pre-renders into HTML - zero loading state

### Key Takeaway
For nearly-static data that rarely changes:
- Use **Server Components** with `fetchQuery` from `convex/nextjs`
- Only use Client Components (`"use client"`) for interactive elements
- Server-rendered data = instant display, no loading flashes
- Still reactive: updates automatically when data syncs in Convex

### Code Pattern
```tsx
// page.tsx - Server Component (no "use client")
import { fetchQuery } from "convex/nextjs";

export default async function Page() {
  const data = await fetchQuery(api.myQuery);
  return <ClientComponent data={data} />;
}

// client-component.tsx - Client Component
"use client";
export function ClientComponent({ data }) {
  // Handle interactivity
}
```
