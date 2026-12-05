# Security implementation notes

This is a code-readiness note, not a penetration test, external audit, or production certification.

## Controls prepared

- Supabase SSR sessions use cookie-backed server clients and `proxy.ts` claim refresh for Next.js 16.
- Login/register return paths are restricted to local paths.
- Account and workspace routes verify the current user on the server. Admin routes require the database-controlled `admin` role; organizer/scanner paths require organization membership.
- The migration enables RLS on profiles, organizations, organization members and events. Profile updates are limited to `display_name`; user-supplied metadata cannot set a role.
- Organization creation checks the authenticated user and creates owner membership in one database function.
- Public event discovery is restricted to published events; organizer event write policies prohibit users from directly setting `published`.
- Event authoring uses a security-definer save RPC with an empty search path and explicit owner/editor membership checks. Direct event/ticket-tier writes are revoked; uploaded covers use a private bucket, MIME/size limits, uploader/org-scoped paths, and signed URLs only for published records or organization members.
- Complimentary ticket codes are randomly generated and stored as hashes. Ticket data has RLS enabled with direct table access revoked; issuance and check-in use narrowly granted, authorization-checked security-definer RPCs with an empty search path. Capacity is locked and checked during issuance, and ticket-row locking prevents duplicate admission.
- Paid checkout and financial operations remain disabled. The application does not use a Supabase service-role key.
- Anonymous sessions are handled without treating Supabase’s expected “no session” state as a server error.

## Must verify before launch

- The migration-six `event_tickets` table and all three RPCs are present in the configured project; anonymous requests are denied with PostgreSQL permission code `42501`, as intended. The user reports applying the migration; the CLI is not linked, so migration history cannot be listed. Run positive/negative authorization and workflow tests using customer, unrelated organization member, owner, editor, scanner, and admin accounts.
- Review the event-authoring security-definer function and storage policies in the target Supabase project; verify that an unrelated account cannot upload, sign, attach, replace, or delete another organizer's cover or event/ticket data.
- Review migration grants and policies with Supabase advisors and a qualified security reviewer. The migration-six table and anonymous denial are verified; authenticated function behavior and the remaining migration objects are not.
- Configure redirect allow-lists, email provider, Vercel environment isolation, logging and rate/abuse controls.
- Review data retention/deletion, operator privacy disclosures, CSP/security headers, third-party image requests, and dependency advisories.
- No penetration test, operational incident plan, backup restore test, payment security review or legal review has been completed.
- `pnpm audit --prod` reports no known vulnerable production dependencies after moving the shadcn generator package to `devDependencies`. `pnpm audit --dev` reports 33 advisories (1 critical, 4 high, 24 moderate, 4 low) in development/build dependencies, including transitive paths through shadcn. This does not establish runtime reachability; assess the build-tool exposure and update applicable dependencies before using untrusted build environments.

Do not treat this implementation note as a claim that the service is secure or ready for financial transactions.
