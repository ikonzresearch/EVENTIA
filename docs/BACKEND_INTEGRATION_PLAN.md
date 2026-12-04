# Backend integration plan

## Provider decisions

- **Identity, database, and storage foundation:** Supabase.
- **Deployment target:** Vercel.
- **Payments:** deliberately paused until a marketplace-capable provider and settlement model are approved. Fapshi is not wired because its published API terms say payment aggregators are unsupported.

## Implemented foundation

The project now includes cookie-backed Supabase SSR clients, a Next.js 16 session-refresh `proxy.ts`, environment placeholders, account registration/sign-in/password reset/sign-out flows, protected account/workspace routing, and a first Postgres migration with row-level security.

The migration defines customer profiles, organizations, organization membership, events, publication states, guarded role helpers, and an atomic organization-creation RPC. Public event and organizer pages read published records from Supabase; the application contains no public sample records. Refer to [BACKEND_READINESS.md](./BACKEND_READINESS.md) for setup steps and boundaries.

## Next implementation sequence

1. User applies all migrations in order and adds Supabase/Vercel configuration. Test Auth email redirects and RLS against real project users and organizations.
2. Verify the prepared event editor, draft/update flow, ticket-tier save RPC, private cover-image Storage policies, and review submission against an isolated Supabase project. Build moderator approval and rejection actions only after those RLS tests pass.
3. Build customer-side event saving as an authenticated repository if cross-device sync is required; decide whether device-only favorites remain supported.
4. Select and contract a marketplace-capable payment provider. Only then add inventory holds, orders, idempotent payment intents, signed webhook verification, refunds, reconciliation, and payouts.
5. Implement ticket issuance and atomic check-in with scanner-role authorization; add attendee, organizer, and admin workflows using database-backed reads/mutations.
6. Define moderation audit logs, promoter terms/commission/fraud rules, privacy retention/deletion, reviewed legal policies, support channels, rate limits, monitoring, backups, and incident procedures.
7. Test migrations and RLS in an isolated Supabase project, run browser journeys against real test accounts, then complete accessibility, dependency, and security reviews before launch.

No Supabase credentials, service-role key, payment secret, or Vercel token should be committed or sent in chat. `.env.example` contains blank placeholders only; the optional service-role variable is server-only and is not currently used by the app.
