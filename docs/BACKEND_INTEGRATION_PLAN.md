# Backend integration plan

## Provider decisions

- **Identity, database, and storage foundation:** Supabase.
- **Deployment target:** Vercel.
- **Payments:** deliberately paused until a marketplace-capable provider and settlement model are approved. Fapshi is not wired because its published API terms say payment aggregators are unsupported.

## Implemented foundation

The project now includes cookie-backed Supabase SSR clients, a Next.js 16 session-refresh `proxy.ts`, environment placeholders, account registration/sign-in/password reset/sign-out flows, protected account/workspace routing, and a first Postgres migration with row-level security.

The migration defines customer profiles, organizations, organization membership, events, publication states, guarded role helpers, and an atomic organization-creation RPC. Public event and organizer pages read published records from Supabase; the application contains no public sample records. Refer to [BACKEND_READINESS.md](./BACKEND_READINESS.md) for setup steps and boundaries.

## Next implementation sequence

1. Supabase public connectivity has been verified locally. The user reports applying migration six; its ticket table and three RPCs are present and deny anonymous access. Verify migration history when linked, and test Auth email redirects and RLS with customer, owner, editor, scanner, and admin accounts.
2. Verify event authoring, ticket-tier capacity, private cover-image Storage, moderation, saved-event sync, complimentary-ticket issuance, QR delivery, duplicate scan handling, and scanner history against the live project.
3. Test migrations and RLS in an isolated Supabase project, run browser journeys against real test accounts, then complete accessibility, dependency, and security reviews before launch.
4. Select and contract a marketplace-capable payment provider. Only then add inventory holds, orders, idempotent payment intents, signed webhook verification, refunds, reconciliation, and payouts.
5. Paid ticket issuance, refunds, and organizer payouts remain blocked on payment-provider approval. Optional complimentary-ticket email delivery is implemented through Resend; configure a verified sender and server-side credentials, then test delivery.
6. Define moderation audit logs, promoter terms/commission/fraud rules, privacy retention/deletion, operator contact, qualified legal/policy review, support channels, rate limits, monitoring, backups, and incident procedures.

No Supabase credentials, service-role key, payment secret, Resend key, or Vercel token should be committed or sent in chat. `.env.example` contains blank placeholders only; the app does not use a service-role key.
