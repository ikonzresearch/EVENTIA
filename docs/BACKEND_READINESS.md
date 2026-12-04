# Backend readiness

The Supabase integration foundation is implemented, but no project credentials have been provided and no remote project or migration has been verified. This is not yet a production launch.

## Implemented

- Cookie-backed Supabase SSR clients for Next.js, including Next.js 16 `proxy.ts` session refresh.
- `.env.example` contains the public project URL/key and canonical site URL. No service-role key is requested or exposed.
- Registration, email confirmation callback, password sign-in, password reset/update, sign-out, and protected account routing.
- A database migration for customer profiles, organizer organizations/memberships, event records, server-controlled roles, and row-level security.
- An authenticated `create_organization` RPC assigns the first owner atomically. New accounts are always created as customers; clients cannot edit their role.
- The home page, event directory/details, and organizer directory/profile now query published Supabase records. No sample event or organizer records are shipped.
- Organizer profile setup is connected. A database-backed event editor now saves drafts, configures up to three XAF ticket tiers, uploads private JPEG/PNG/WebP covers, and submits events for review. Follow-up migrations add the tier schema, private Storage bucket/policies, authorized save RPC, and region-aware free-text city/town/village support.
- Admin event moderation is implemented with a pending-review queue, private cover/ticket preview, and an admin-only RPC that publishes or rejects pending submissions. Rejections require organizer-visible feedback. Moderation awaits the new migration and live-project verification.
- Saved events are device-local for guests and account-synchronized for signed-in users through a private, row-level-secured table. Existing device favorites are imported at sign-in; the latest migration and live-project verification are required.
- All 12 categories have distinct local Unsplash event images, with responsive 1280px/1920px/3840x2160 JPEG variants reused across the homepage and auth experience. These pages no longer rely on third-party image requests at runtime.
- All 10 Cameroon regions have local, location-specific city photography on the landing page and city directory; extra cities remain discoverable. Credits and individual reuse licenses are listed in `docs/CITY_IMAGE_ATTRIBUTION.md`.
- Orders, ticket sales, checkout, payment, scanning, and payout workflows are not enabled. Fapshi is not wired.

## Connect a Supabase project

1. Copy `.env.example` to `.env.local`.
2. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (preferred) or the legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_SITE_URL` using your project URL, public key, and local/production origin. Keep `.env.local` local and uncommitted. `SUPABASE_SERVICE_ROLE_KEY` is optional, is not used by this app, and must never be exposed to browser code or committed; it bypasses row-level security.
3. Apply all migrations in order: `supabase/migrations/20261130000000_initial_marketplace.sql`, `supabase/migrations/20261202000000_event_authoring.sql`, `supabase/migrations/20261202153100_cameroon_regions_and_places.sql`, `supabase/migrations/20261203000000_admin_event_moderation.sql`, then `supabase/migrations/20261204000000_user_saved_events.sql`.
4. In Supabase Auth URL configuration, set the site URL and allow the local and deployed `/auth/callback` redirect URLs. Configure the email provider and test confirmation/reset emails.
5. Add the same public environment variables to the Vercel deployment (Preview/Production as appropriate), set `NEXT_PUBLIC_SITE_URL` to the deployed origin, then redeploy.
6. Create a test customer and organizer account. Verify signup, confirmation, reset, logout, organization ownership, public event visibility, and denied cross-organization reads before opening the service.

The browser key is deliberately a public Supabase publishable/anon key; row-level security is the authorization boundary. Never substitute a service-role key in browser code.

## Remaining release blockers

- No live project credentials, deployed Vercel configuration, or applied remote migration has been verified. The event editor, image upload, private Storage policies, ticket-tier save RPC, and review submission are code-prepared but not verified against a real project.
- Admin event review and publication/rejection are implemented but await migration/project verification. Historical moderation audit logs, ticket inventory mutation, payments/orders, refunds, ticket validation/scanning, promoters, payouts, support inbox, monitoring, backups, and rate-limit/abuse operations are not implemented.
- `profiles.role` defaults to `customer`. An administrator must be assigned through a trusted Supabase database-admin process after reviewing access; no user-facing role elevation exists.
- Privacy, retention/deletion process, operator identity, support channels, terms, refund policy, and accessibility review still require real operational details and qualified review.
- Saved-event account synchronization requires applying `20261204000000_user_saved_events.sql` and verifying it against the live project's RLS policies.

## Payment decision

Checkout stays disabled pending approval of a provider and compliant marketplace settlement model. Fapshi is not configured. Its API documentation states payment aggregators are unsupported; do not collect marketplace payments through it without written provider approval and an approved merchant/settlement structure: [Fapshi API documentation](https://docs.fapshi.com/llms.txt).
