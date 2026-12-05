# Backend readiness

The Supabase integration is connected to the locally configured project. A read-only public event query succeeded and returned zero published events. On 2026-12-05, read-only API probes confirmed the `event_tickets` table and all three migration-six RPCs exist. Anonymous requests to the table and RPCs are denied with PostgreSQL permission code `42501`, as intended by their grants. This verifies schema presence and the anonymous boundary only; it does not verify authenticated roles, RPC behavior as a real user, Storage, email delivery, or production readiness.

## Implemented

- Cookie-backed Supabase SSR clients for Next.js, including Next.js 16 `proxy.ts` session refresh.
- `.env.example` contains public Supabase URL/key placeholders and the canonical site URL, plus optional server-only Resend sender settings and monitored support/privacy/security contact addresses. No service-role key is needed by the app.
- Registration, email confirmation callback, password sign-in, password reset/update, sign-out, and protected account routing.
- Customer display-name editing through the existing self-update profile policy; test the save with a signed-in account.
- A database migration for customer profiles, organizer organizations/memberships, event records, server-controlled roles, and row-level security.
- An authenticated `create_organization` RPC assigns the first owner atomically. New accounts are always created as customers; clients cannot edit their role.
- The home page, event directory/details, and organizer directory/profile now query published Supabase records. No sample event or organizer records are shipped.
- Organizer profile setup is connected. A database-backed event editor now saves drafts, configures up to three XAF ticket tiers, uploads private JPEG/PNG/WebP covers, and submits events for review. Follow-up migrations add the tier schema, private Storage bucket/policies, authorized save RPC, and region-aware free-text city/town/village support.
- Admin event moderation is implemented with a pending-review queue, private cover/ticket preview, and an admin-only RPC that publishes or rejects pending submissions. Rejections require organizer-visible feedback. Moderation awaits the new migration and live-project verification.
- Saved events are device-local for guests and account-synchronized for signed-in users through a private, row-level-secured table. Existing device favorites are imported at sign-in; the latest migration and live-project verification are required.
- All 12 categories have distinct local Unsplash event images, with responsive 1280px/1920px/3840x2160 JPEG variants reused across the homepage and auth experience. These pages no longer rely on third-party image requests at runtime.
- All 10 Cameroon regions have local, location-specific city photography on the landing page and city directory; extra cities remain discoverable. Credits and individual reuse licenses are listed in `docs/CITY_IMAGE_ATTRIBUTION.md`.
- Complimentary ticket issuance and QR check-in are implemented for published events with free ticket tiers. Organizer owners/editors can issue capacity-limited tickets; owners/scanners can perform atomic check-in and see a limited scan history. Ticket codes are stored as hashes. The user reports applying migration six; its table and three RPCs are present and deny anonymous access. If `RESEND_API_KEY` and `EMAIL_FROM` are configured, an optional plain-text ticket email is sent to the attendee; delivery remains unverified. Authenticated RPC and role behavior still need testing.
- Paid ticket sales, checkout, payment, refunds, and payouts are not enabled. Fapshi is not wired.

## Connect a Supabase project

1. Copy `.env.example` to `.env.local`.
2. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (preferred) or the legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_SITE_URL` using your project URL, public key, and local/production origin. Keep `.env.local` local and uncommitted. The app does not need `SUPABASE_SERVICE_ROLE_KEY`.
3. If setting up a new project, apply all six migrations in timestamp order: `supabase/migrations/20261130000000_initial_marketplace.sql`, `supabase/migrations/20261202000000_event_authoring.sql`, `supabase/migrations/20261202153100_cameroon_regions_and_places.sql`, `supabase/migrations/20261203000000_admin_event_moderation.sql`, `supabase/migrations/20261204000000_user_saved_events.sql`, then `supabase/migrations/20261205000000_complimentary_ticket_checkin.sql`. The configured project’s ticket table and all three RPCs are visible; migration history is not linked to the local CLI.
4. In Supabase Auth URL configuration, set the site URL and allow the local and deployed `/auth/callback` redirect URLs. Configure the email provider and test confirmation/reset emails.
5. To email complimentary tickets, verify a sending domain with Resend, then set server-only `RESEND_API_KEY` and `EMAIL_FROM`. Set `SUPPORT_EMAIL`, `PRIVACY_EMAIL`, and `SECURITY_EMAIL` to monitored addresses; these are displayed on `/contact`. Keep API keys server-only.
6. Add public Supabase variables and server-only Resend settings to Vercel (Preview/Production as appropriate), set `NEXT_PUBLIC_SITE_URL` to the deployed origin, then redeploy.
7. Create separate customer, owner/editor, scanner, and admin test accounts. Verify signup, confirmation, reset, logout, organization ownership, event publishing, complimentary ticket email, check-in, and denied cross-organization reads before opening the service.

The browser key is deliberately a public Supabase publishable/anon key; row-level security is the authorization boundary. Never expose service-role or Resend secret keys in browser code or commit them.

## Remaining release blockers

- No production deployment is verified. Authenticated tests for event authoring, moderation, saved-event sync, complimentary ticket issuance, scanner authorization, and concurrent duplicate check-in remain required. The migration-six table and RPCs exist and deny anonymous access; this is not an end-to-end authorized workflow test.
- Historical moderation audit logs, paid orders, payments, refunds, promoters, payouts, support inbox, monitoring, backups, and rate-limit/abuse operations are not implemented.
- `profiles.role` defaults to `customer`. An administrator must be assigned through a trusted Supabase database-admin process after reviewing access; no user-facing role elevation exists.
- Privacy, retention/deletion process, operator identity, monitored support channels, terms, refund policy, and accessibility review still require real operational details and qualified review. The owner has not yet decided the legal operator/contact or retention schedule; the Supabase project is in Europe, with the exact region identifier unconfirmed. Public policy pages document known behavior and these open items; they are not final legal advice.
- Saved-event synchronization and ticket/check-in flows require authenticated live-project verification. Ticket emails are optional and require verified Resend sender configuration; otherwise organizers hand the one-time QR/code to attendees.

## Payment decision

Checkout stays disabled pending approval of a provider and compliant marketplace settlement model. Fapshi is not configured. Its API documentation states payment aggregators are unsupported; do not collect marketplace payments through it without written provider approval and an approved merchant/settlement structure: [Fapshi API documentation](https://docs.fapshi.com/llms.txt).
