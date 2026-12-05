# Route verification

## Verified against the configured project

The local Supabase URL and public key are configured. The login page displays the account form rather than the missing-configuration prompt. A read-only published-events query returned no records, which is an honest empty state rather than a seeded demo catalog.

On 2026-12-05, read-only API requests confirmed the migration-six ticket table and all three ticket RPCs exist. Requests made as an anonymous visitor were denied with PostgreSQL permission code `42501`, as intended. This verifies schema presence and anonymous denial, not authenticated ticket operations.

## Browser and build checks

- `pnpm typecheck` — passed.
- `pnpm build` — passed; public, account, organizer, moderation, and scanner routes generated.
- `pnpm test:e2e` against the production build — passed; 14 journeys.
- Public content, policy routes, internal links, and absence of Supabase setup prompts were checked.
- Unknown category, city, and page slugs return 404; homepage search/city selections transfer to `/events`.
- Responsive discovery, mobile navigation, image pages, and baseline security headers were checked.
- Checkout remains disabled and creates no order.

## Still needs real authenticated accounts

- Signup, confirmation-email delivery, sign-in, sign-out, and password recovery/update.
- Organizer creation, event authoring/moderation, saved-event synchronization, and private cover Storage.
- Positive and negative RLS access across unrelated customer, owner, editor, scanner, and admin accounts.
- Complimentary ticket issuance, event-bound scans, concurrent duplicate scans, camera permissions, and scan history.
- Vercel deployment behavior and redirect/environment settings.

The migration history cannot be independently listed until the Supabase CLI is linked. Public policy pages document current product behavior, but final legal/privacy publication still needs the operator identity/contact, a retention schedule, the exact Supabase region identifier, and qualified review.
