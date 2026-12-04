# Known limitations

- Supabase clients, authentication flows, SQL migration and RLS policies are prepared, but no real Supabase project has been configured or verified.
- The public catalog is database-backed and intentionally has no sample event/organizer listings. It remains empty until real organizers publish records.
- Event draft editing, up to three ticket tiers, private image uploads, custom city/town/village and region entry, submit-for-review, and an admin publish/reject queue with organizer-visible rejection notes are implemented but await application and testing of the ordered Supabase migrations in a project. Historical moderation audit logs are not implemented.
- Signed-in saved events sync through Supabase RLS; guest favorites remain device-local. Account synchronization awaits application and testing of the new saved-events migration in a live project.
- Checkout is disabled pending approval of a marketplace-capable provider. No inventory reservation, payment, order, ticket, scanner validation or payout exists.
- Admin routes check a database role; assigning the first administrator requires a trusted database-admin process. Admin operational actions are not enabled.
- Scanner and promoter routes do not perform real functions.
- Legal policies, contact channel, support operations, privacy retention/deletion, and accessibility review still need completion.
- All 12 categories and the 10 regional city hubs use local imagery; city-image credits and licenses are listed in `docs/CITY_IMAGE_ATTRIBUTION.md`. Organizer-submitted covers require Supabase Storage and are not yet verified.
- TypeScript, build and E2E checks without a configured project cannot establish production RLS, email delivery or Vercel integration.
- The imported workspace has no `.git` directory, so source history/diff is unavailable.
