# Eventia completion plan

## Inspected architecture

- Next.js App Router with React 19 and TypeScript, configured for pnpm.
- A single client-rendered homepage in `app/page.tsx`, global custom CSS in `app/globals.css`, and one unused shadcn-style button component.
- Static event content embedded in the homepage; no API, database, authentication, payment, ticket inventory, or scanner validation service exists.
- Existing assets are generic placeholders. Homepage photography is loaded from Unsplash.
- Node.js 24 is available. pnpm is not globally installed; the package manager field and lockfile specify pnpm 12.3.4.

## Gaps found

- No route architecture beyond `/`; search and city filtering are local, while tabs and many links are decorative anchors.
- Event and city strings contain mojibake from text encoding damage.
- Build configuration suppresses TypeScript failures.
- No loading/error/empty-state patterns, real submission persistence, automated tests, or documented backend boundary.
- No motion or 3D package is installed.

## Execution phases

1. Restore strict TypeScript build checks and document demo/backend boundaries.
2. Centralize typed Cameroon demo data and add reusable event discovery/filtering.
3. Add category, city, event detail, organizer, customer, organizer dashboard, admin, scanner, and support/legal route experiences with explicit demo labeling and correct invalid-slug handling.
4. Add a reusable reduced-motion-aware motion layer and procedural, lazy-loaded 3D character scenes with a non-WebGL fallback.
5. Add responsive/accessibility improvements and route/interaction verification.

## Architecture decisions

- Use static typed demo records and App Router server pages. Client components are limited to search/filter/ticket selection and animation.
- Keep all account, checkout, organizer publishing, admin, and scanning functions explicitly demo-only. Do not imply durable writes, authorization, inventory reservation, payment, or ticket validity.
- Use Motion for UI transitions and React Three Fiber for optional procedural characters. Do not add a backend or external service credentials.
- Add the full requested route surface through reusable page families; invalid entity slugs use Next.js `notFound()`.
