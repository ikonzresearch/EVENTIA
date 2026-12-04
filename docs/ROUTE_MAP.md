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
| `/account/profile`, `/account/orders`, `/account/favorites` | Customer account | Protected routes; favorites sync to the signed-in account (guest favorites remain device-local). Order/profile tools are not enabled. |
| `/checkout`, `/orders` | Purchase | Explicitly unavailable; no payment, order, reservation or ticket is created. |
| `/organizer` | Organizer acquisition | Public setup information and registration/sign-in links. |
| `/organizer/onboarding` | Organizer account | Protected organization setup; creates organization and owner membership through an RPC. |
| `/organizer/events`, `/organizer/events/create`, `/organizer/events/edit?id=...` | Organizer workspace | Organization-protected database event list/editor; choose one of the 10 regions or enter a custom one, type any city/town/village, manage up to three ticket tiers, upload covers, and submit for review. Public publication and ticket sales remain unavailable. |
| `/organizer/*` | Organizer workspace | Protected by Supabase session and organization membership; remaining tools display unavailable status, not fake records. |
| `/admin/events` | Event moderation | Admin-only review queue; private covers and ticket tiers are previewed, with publish/reject actions and organizer-visible rejection feedback. Requires the moderation migration. |
| `/admin/*` | Administration | Other sections remain guarded placeholders; protected by server-verified `admin` profile role. |
| `/scanner/*` | Entrance staff | Protected by organization membership; ticket scanning is not enabled. |
| `/promoters` | Promotion | Explains promotion/referral tools are unavailable. |
| `/about`, `/contact`, `/help`, `/faq`, `/privacy`, `/terms`, `/cookies`, `/refund-policy`, `/organizer-terms`, `/accessibility`, `/security`, `/data-deletion` | Support/legal/trust | Explicit service status; legal copy is not final and requires qualified review. |

Unknown routes and unknown static category/city slugs use `notFound()`. Workspace data access is additionally constrained by Supabase row-level security; UI checks are not a substitute for RLS.
