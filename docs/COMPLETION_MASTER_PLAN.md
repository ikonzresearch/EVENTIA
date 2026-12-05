# Eventia completion status

This status supersedes the original static-demo implementation plan.

## Current product

- Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, and Supabase SSR.
- Public discovery uses published Supabase event and organizer records; no sample event listings are shipped.
- Supabase Auth supports registration, sign-in, confirmation callback, password reset/update, sign-out, and protected routes.
- Organizer accounts can prepare event drafts, ticket tiers, locations, and private event covers, then submit events for moderation.
- Admins can publish or reject event submissions; customers can save events on-device or sync them to an account.
- Complimentary ticket issuance and scanner routes are implemented. The migration-six ticket table and RPCs are present in the configured project and deny anonymous access. Authenticated issuance and check-in remain unverified.
- Paid checkout, payments, paid orders, refunds, and payouts remain disabled.
- About, help, contact, privacy, cookie, terms, refund, organizer terms, accessibility, security, and data-deletion pages describe current product behavior. They are not final legal policies.

## Verified in this pass

- TypeScript check and production build pass.
- 14 Playwright journeys pass against the production build.
- Configured login renders without a Supabase-key setup prompt.
- Read-only API checks find the migration-six table and all three RPCs; anonymous access/execution is rejected with PostgreSQL `42501`.

## Remaining before opening publicly

1. Complete signed-in customer, organizer, administrator, and scanner journeys with separate real test accounts; verify role isolation, email delivery, storage access, ticket issuance, and concurrent scans.
2. Verify migration history when the project is linked and test migrations/RLS in an isolated Supabase project.
3. Configure and smoke-test the Vercel deployment, auth redirects, and email provider.
4. Decide the legal operator identity, jurisdiction, monitored support/privacy/security contact, retention/deletion schedule, and exact Supabase region identifier; obtain qualified legal/privacy review.
5. Add monitoring, abuse controls, backups/recovery and incident procedures; complete accessibility/performance review.
6. Select a marketplace-compatible payment provider and settlement model before enabling paid checkout, refunds, or payouts.

The operator identity, support/privacy contact, and retention schedule are currently undecided. The project is in Europe; the exact region identifier has not been confirmed.
