# Testing report

## Automated coverage

The Playwright suite contains 14 journeys covering:

- Baseline response security headers.
- Empty public event listings and disabled checkout.
- Category/city routes, unknown-route 404s, and homepage search handoff.
- Login, registration, password-reset navigation, and anonymous protected-route behavior with configured Supabase credentials.
- Public About/contact/help/FAQ/privacy/cookie/terms/refund/organizer/accessibility/security/deletion content, related links, and configured login copy.
- Category/account imagery, city imagery across Cameroon’s ten regions, mobile navigation, responsive layouts, and representative screenshots.

The suite passed against the optimized production build: 14/14 tests.

## Verification for this phase

- `pnpm typecheck` — passed.
- `pnpm build` — passed; public, account, organizer, moderation, and scanner routes generated.
- `pnpm test:e2e` against the production build — passed; 14 tests in 40.6 seconds.
- `pnpm audit --prod` — no known vulnerable production dependencies after moving the shadcn generator package to `devDependencies`.
- `pnpm audit --dev` — 33 advisories: 1 critical, 4 high, 24 moderate, 4 low. These affect development/build dependencies; the shadcn package is among the affected dependency paths. Assess and resolve the build-tool exposure before relying on untrusted build environments.

The browser suite uses the configured project but does not authenticate real users or prove database authorization. Read-only API probes confirmed the migration-six ticket table and its three RPCs exist and deny anonymous access; they do not exercise authenticated RPC behavior or prove every migration object is present. The configured login route no longer displays the missing-key setup prompt.

## Coverage gaps

- No isolated Supabase integration environment or automated migration/RLS test exists.
- Authenticated event authoring/moderation, saved-event sync, complimentary ticket issuance, concurrent duplicate check-in, scanner role isolation, and camera scanning still require real test accounts.
- Email delivery, deployment behavior, and backups/recovery are not verified.
- No automated WCAG/axe run, complete keyboard/screen-reader review, real-device performance test, or visual-regression baseline exists.
