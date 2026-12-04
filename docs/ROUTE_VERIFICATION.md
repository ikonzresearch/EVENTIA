# Route verification

## Verified without a configured Supabase project

`pnpm test:e2e` passes all nine browser journeys in the current no-credentials configuration:

- Public catalog/category routes show service setup/empty states and do not render sample event records.
- Unknown category, city, and page slugs return 404.
- Homepage search/city selections transfer to `/events`.
- Ticket checkout remains unavailable and creates no order.
- Authentication pages expose sign-in, registration, and password reset navigation.
- Account, organizer, scanner and admin workspaces show setup/access states rather than sample metrics or records.
- Mobile navigation and horizontal overflow checks pass at 360, 390, 430, 768, 1024 and 1440 px.

The production build and TypeScript check also pass without Supabase credentials.

## Requires a configured Supabase test project

These are not yet remotely verified:

- Signup, email confirmation, sign-in, sign-out, password recovery/update.
- Migration application, profile trigger and organization-creation RPC.
- Positive and negative RLS access across anonymous users, unrelated accounts, owners, editors, scanner members and admins.
- Live event and organizer queries, published visibility, and Vercel environment configuration.

No checkout, payment, order, ticket, scanner validation or promoter payout is enabled. Event moderation is implemented in the app and database migration, but no real moderation journey can be declared verified until the migration is applied and tested with project-specific administrator/organizer accounts.
