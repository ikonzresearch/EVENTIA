# Eventia implementation progress

Updated: 2026-12-05.

## Implemented

- Supabase-backed authentication, account recovery, protected customer/organizer/admin/scanner routes, and organization onboarding.
- Public discovery backed by published Supabase events and organizers; no public demo records.
- Event draft editing, ticket tiers, private event-cover uploads, moderation, and organizer-visible rejection feedback.
- Device-local guest favorites and signed-in saved-event synchronization.
- Complimentary ticket issuance, QR/manual code scanning, atomic check-in, and event-scoped scan history. The migration-six table and RPCs exist in the configured project and reject anonymous access.
- Cameroon’s ten regions, free-text town/village event locations, local category/city photography, and responsive navigation.
- Public About, help, contact, privacy, cookie, terms, refund, organizer terms, accessibility, security, and data-deletion pages.
- Baseline browser security headers and a shared auth-session lookup that handles anonymous sessions without rendering a server error.

## Intentionally unavailable or not yet verified

- Paid checkout, payment processing, paid orders, refunds, organizer payouts, and promoter commissions.
- Authenticated user journeys, RLS isolation, email delivery, private Storage access, complimentary ticket issuance, scan concurrency, and live camera scanning.
- Self-service account deletion, an Eventia support channel, a documented retention schedule, monitoring, backups/recovery, and incident operations.
- Final legal/privacy policy publication pending operator identity, contact, retention decisions, exact Supabase region, and qualified review.
- Vercel production deployment and environment/redirect verification.

## Latest checks

- `pnpm typecheck` — passed.
- `pnpm build` — passed.
- `pnpm test:e2e` against the production build — passed; 14 journeys.
- Production dependency audit — no known vulnerable runtime dependencies. Development/build dependency advisories remain documented in `docs/TESTING_REPORT.md`.

See `docs/BACKEND_READINESS.md` and `docs/PRODUCT_COMPLETION_AUDIT.md` for setup and release blockers.
