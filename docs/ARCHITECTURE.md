# Eventia application architecture

## Current runtime

- Next.js 16 App Router. Server Components load public catalog data and guard private workspaces; client components handle filters, forms, Motion and R3F scenes.
- Supabase SSR clients are created in `lib/supabase/`; root `proxy.ts` refreshes auth cookies and claims.
- `lib/repositories/public-event-repository.ts` and `public-organization-repository.ts` read published public records.
- `supabase/migrations/20261130000000_initial_marketplace.sql` owns profile, organization/member, event, publication and RLS definitions. Follow-up migrations add authoring, Cameroon region/place support, and admin event moderation.
- Event categories and Cameroon’s 10 regions in `lib/catalog-data.ts` are static taxonomy metadata, not event/organizer seed records. City, town, village and custom region names are organizer-entered event data.
- City images are locally hosted and mapped to their named Cameroon locations; see [CITY_IMAGE_ATTRIBUTION.md](./CITY_IMAGE_ATTRIBUTION.md) for image credits and licenses.
- Explicit routes serve home, catalog, details, categories, cities, organizer profiles, and identity pages. `app/[...slug]/page.tsx` still maps remaining account/workspace/support pages.

## Trust boundaries

- Only Supabase publishable configuration is exposed to the browser. No service-role key or payment secret is used.
- New profiles default to `customer`; privileged role assignments cannot be made from client profile updates.
- Organization creation is an authenticated database RPC that creates both the organization and its owner membership.
- Public catalog reads require `published` event status. Organization membership and admin role access are enforced by row-level security in addition to page guards.
- Local favorites are convenience preferences only, saved in the current browser and not synchronized or authoritative.
- Checkout, ticket stock, orders, payments, QR tokens, refunds, commissions and check-ins are disabled, not simulated.

## Remaining architecture work

Organizer drafts, cover uploads, ticket tiers, and admin event approval/rejection are implemented. Rejections include organizer-visible feedback; approval is the only moderation action that publishes an event. The workflow awaits migration application and live-project verification. Add transaction-safe checkout/ticket/check-in workflows only after an approved marketplace payment model. Keep input validation and authorization in server actions/repositories and RLS policies; never trust browser route guards alone.
