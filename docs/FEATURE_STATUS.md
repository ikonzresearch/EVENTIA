# Eventia feature status

| Feature | Status | Current trust boundary |
| --- | --- | --- |
| Public event discovery | Connected to Supabase | Only future, published database events are queried. No sample listings are shipped. Requires project configuration and migration. |
| Search, filters and city/category routes | Partially complete | Browser filters real query results; city routes cover all 10 regions’ representative hubs, while event authors can enter any town or village. No server pagination or full-text search yet. |
| Organizer directory and profiles | Connected to Supabase | Only organizers with published events appear; project setup required. |
| Customer authentication | Implemented, awaiting project setup | SSR email registration/confirmation, sign-in, reset/update password, sign-out, session refresh, protected routes. Must verify against a real Supabase project. |
| Organizer profile creation | Implemented, awaiting project setup | Authenticated SQL RPC creates an organization and owner membership atomically. |
| Saved events | Implemented, awaiting migration/project verification | Guests save to the current device; signed-in users sync favorites to their account under row-level security. Existing device favorites are imported at sign-in. |
| Event authoring | Implemented, awaiting migration/project verification | Organizer editor saves private drafts, updates drafts, configures up to three XAF ticket tiers, uploads private JPEG/PNG/WebP cover images, selects a Cameroon region or enters a custom one, and types any city/town/village. Rejected events can be corrected and resubmitted. All five migrations must be applied; pending review is not published. |
| Event moderation/publication | Implemented, awaiting migration/project verification | Admins can review pending submissions, preview private covers/ticket tiers, publish approved events, or reject with organizer-visible feedback. |
| Orders, checkout and payments | Disabled | No charge, inventory hold, order or ticket can be created. Checkout awaits marketplace-provider approval. |
| Organizer analytics, attendees and finances | Not enabled | No fake metrics or sample records are displayed; database-backed workflows remain to be built. |
| Scanner/check-in | Not enabled | Protected workspace route only; no QR validation or ticket state transition. |
| Admin moderation/authorization | Moderation enabled in code; project setup required | `/admin/events` requires the database `admin` role. Role assignment remains a trusted database-admin task; moderation history/audit log is not yet available. |
| Promoter referrals and commissions | Not enabled | No referral tracking, commission or payout claims. |
| Legal, privacy and support | Incomplete | Draft/legal-review states are explicit; real operator details, support channel and qualified review are required. |
| Vercel deployment | Prepared, not configured | Add the documented environment variables and deploy after applying the Supabase migration. |
| Category/account imagery | Implemented | Local responsive event photography with 1280px and 3840px variants; event photos submitted by organizers remain private until associated with a published event. |
| Cameroon location imagery | Implemented | Local city photos match the 10 regional hubs across the homepage, city directory, and city detail pages; source credits and licenses are documented. |
| Browser verification | In progress | Typecheck/build/E2E cover setup and no-sample states; live Supabase account/RLS journeys cannot be verified without a project. |
