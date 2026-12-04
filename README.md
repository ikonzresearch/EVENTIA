# EVENTIA

Find the feeling. Keep the memory.

Eventia is an event discovery and organizer platform for Cameroon and beyond, built with Next.js, Supabase, and TypeScript.

## Run locally

Requirements: Node.js and Corepack.

```powershell
corepack pnpm install
Copy-Item .env.example .env.local
corepack pnpm dev
```

Set the Supabase project URL, public publishable key (or legacy anon key), and local site URL in `.env.local`. Never commit `.env.local` or put a Supabase service-role key in browser-visible variables. See [backend readiness](docs/BACKEND_READINESS.md) for the ordered migrations, authentication setup, and production checklist.

## Checks

```powershell
corepack pnpm typecheck
corepack pnpm build
corepack pnpm test:e2e
```

Checkout and payment remain disabled until a marketplace-compatible provider and settlement model are approved.
