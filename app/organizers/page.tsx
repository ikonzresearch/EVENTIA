import { getPublicOrganizations } from '@/lib/repositories/public-organization-repository'

export default async function OrganizersPage() {
  const result = await getPublicOrganizations()
  return <main className="directory-page"><p className="section-kicker">EVENTIA · CAMEROON</p><h1>Meet local organizers</h1>
    {result.status === 'not-configured' ? <div className="catalog-empty"><span>Organizer profiles are unavailable</span><p>Organizer profiles are temporarily unavailable. Please try again later.</p></div>
      : result.status === 'error' ? <div className="catalog-empty" role="alert"><span>Organizer profiles are temporarily unavailable</span><p>Please try again later.</p></div>
        : result.organizations.length ? <div className="directory-grid">{result.organizations.map((organizer, i) => <a key={organizer.slug} className={`directory-tile tone-${i % 5}`} href={`/organizers/${organizer.slug}`}><span>{organizer.name}</span><p>{organizer.description}</p><strong>View organizer →</strong></a>)}</div>
          : <div className="catalog-empty"><span>No organizers have published events yet</span><p>Organizer profiles appear here when an event is published.</p><a className="button button-dark" href="/organizer">Create an organizer account</a></div>}
  </main>
}
