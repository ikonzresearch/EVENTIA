# Eventia route map

| Path | Experience | Current implementation |
| --- | --- | --- |
| `/` | Public marketplace | Responsive landing page populated from published Supabase event/organizer records; explicit setup/empty/error states. |
| `/events`, `/events/[slug]` | Public discovery | Live published-event catalog and details. Ticket checkout is unavailable. |
| `/categories`, `/categories/[slug]` | Public discovery | Responsive photo-led category directory and detail headers; matching published events come from Supabase. |
| `/cities`, `/cities/[slug]` | Public discovery | Local-photo directory for Cameroon’s 10 regions and representative cities; published events can also be created for other towns and villages. |
| `/organizers`, `/organizers/[slug]` | Public profiles | Published Supabase organizer profiles and future event listings. |
| `/login`, `/register`, `/forgot-password`, `/reset-password`, `/auth/callback` | Identity | Supabase email authentication, confirmation callback, reset and recovery flows; requires project configuration. |
| `/account` | Customer account | Authenticated account overview and sign-out. |
| `/account/profile`, `/account/orders`, `/account/favorites` | Customer account | Protected routes; display-name editing and account-synced favorites are implemented (guest favorites remain device-local). Orders remain unavailable while paid checkout is disabled. |
| `/checkout`, `/orders` | Purchase | Explicitly unavailable; no payment, order, reservation or ticket is created. |
| `/organizer` | Organizer acquisition | Public setup information and registration/sign-in links. |
| `/organizer/onboarding` | Organizer account | Protected organization setup; creates organization and owner membership through an RPC. |
| `/organizer/events`, `/organizer/events/create`, `/organizer/events/edit?id=...` | Organizer workspace | Organization-protected database event list/editor; choose one of the 10 regions or enter a custom one, type any city/town/village, manage up to three ticket tiers, upload covers, and submit for review. |
| `/organizer/attendees` | Organizer workspace | Owner/editor can issue capacity-limited complimentary admissions for published events with free ticket tiers. QR secret is shown once and can optionally be emailed through configured Resend; paid checkout remains disabled. |
| `/organizer/*` | Organizer workspace | Protected by Supabase session and organization membership; remaining tools display unavailable status, not fake records. |
| `/admin/events` | Event moderation | Admin-only review queue; private covers and ticket tiers are previewed, with publish/reject actions and organizer-visible rejection feedback. Requires the moderation migration. |
| `/admin/*` | Administration | Other sections remain guarded placeholders; protected by server-verified `admin` profile role. |
| `/scanner/events`, `/scanner/scan?event=...`, `/scanner/history?event=...` | Entrance staff | Owners/scanners see published events for their organizations, scan QR codes by camera or manual entry, perform atomic one-time check-in, and view recent scan results. Requires the complimentary ticket migration. |
| `/promoters` | Promotion | Explains promotion/referral tools are unavailable. |
| `/about`, `/contact`, `/help`, `/faq`, `/privacy`, `/terms`, `/cookies`, `/refund-policy`, `/organizer-terms`, `/accessibility`, `/security`, `/data-deletion` | Support/legal/trust | Product-specific current-state information, with privacy/terms/refund notices identifying missing operator contact, retention details, and qualified legal review. |

Unknown routes and unknown static category/city slugs use `notFound()`. Workspace data access is additionally constrained by Supabase row-level security; UI checks are not a substitute for RLS.
