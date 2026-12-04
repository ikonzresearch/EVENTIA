# Testing report

## Automated coverage

The Playwright suite now checks:

- No sample event listings appear in the public directory.
- Category/city routes, unknown static slugs and unknown page paths.
- Homepage search/city query handoff.
- Authentication form routes and password-reset navigation.
- Checkout stays unavailable and creates no order.
- Account/workspace setup states do not expose sample records without credentials.
- Mobile navigation, screenshots, and horizontal overflow at 360, 390, 430, 768, 1024 and 1440 pixels.

The E2E suite cannot verify remote Supabase behavior without configured project credentials; signup/confirmation/reset, RLS authorization, organization RPC and live event records still require a configured test project. The Next dev server logs a pre-existing Three.js `Clock` deprecation warning during WebGL rendering.

## Verification for this phase

Run after code changes:

- `pnpm typecheck` — passed.
- `pnpm build` — passed; 36 routes generated.
- `pnpm test:e2e` — passed; all 9 journeys passed in 42.2 seconds.
- `pnpm audit --prod` (pnpm 12.3.4) — reports 31 advisories: 1 critical, 2 high, 24 moderate, 4 low. Reported packages include `cross-spawn`, `zod`, and `body-parser`; the reported dependency paths run through `shadcn`. This dependency audit does not establish whether the affected code is reachable in the deployed application. Resolve or document the exposure before deployment.

## Coverage gaps

- No Supabase integration test environment or migration/RLS automated test exists.
- No complete real-user auth, organizer, moderation, purchase, scanner, promoter or payout journey.
- No automated WCAG/axe run, full keyboard/screen-reader audit, broken-link crawler, or performance check on real devices.
- Existing WebGL scene has a previously observed Three.js `Clock` deprecation warning.
- E2E screenshots are representative, not visual-regression baselines.
