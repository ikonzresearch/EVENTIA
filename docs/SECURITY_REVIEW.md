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
- Checkout and all financial/ticket operations remain disabled. No payment credentials or service-role key are present.

## Must verify before launch

- Apply the migration to a test Supabase project and run positive/negative RLS tests using anonymous, customer, unrelated organization member, owner, scanner and admin accounts.
- Review the event-authoring security-definer function and storage policies in the target Supabase project; verify that an unrelated account cannot upload, sign, attach, replace, or delete another organizer's cover or event/ticket data.
- Review migration grants and policies with Supabase advisors and a qualified security reviewer. The SQL has not been applied to a live project.
- Configure redirect allow-lists, email provider, Vercel environment isolation, logging and rate/abuse controls.
- Review data retention/deletion, operator privacy disclosures, CSP/security headers, third-party image requests, and dependency advisories.
- No penetration test, operational incident plan, backup restore test, payment security review or legal review has been completed.
- `pnpm audit --prod` (pnpm 12.3.4) reports 31 advisories at this check: 1 critical, 2 high, 24 moderate, 4 low. The high findings affect `zod` and `body-parser`; the critical finding affects `cross-spawn`. Reported dependency paths run through `shadcn`. This audit result alone does not establish that affected code is reachable at runtime. Determine exposure, update affected dependencies where appropriate, and rerun the audit before deployment.

Do not treat this implementation note as a claim that the service is secure or ready for financial transactions.
