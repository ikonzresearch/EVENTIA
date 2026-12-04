import { cameroonRegions, cities } from '@/lib/catalog-data'
import { cityImageAttributions, getCityImageUrl } from '@/lib/city-imagery'

export default function CitiesPage() {
  const featuredCitySlugs = new Set<string>(cameroonRegions.map((region) => region.city.slug))
  const otherCities = cities.filter((city) => !featuredCitySlugs.has(city.slug))

  return <main className="directory-page city-directory-page">
    <p className="section-kicker">DISCOVER ALL 10 REGIONS OF CAMEROON</p>
    <h1>Find events close to home</h1>
    <p className="city-directory-intro">Explore regional hubs or search by any town, village or venue. Local communities belong on the map too.</p>
    <div className="city-region-grid">
      {cameroonRegions.map((region) => <a key={region.slug} className="city-region-tile" href={`/cities/${region.city.slug}`}>
        <img src={getCityImageUrl(region.city.imageKey)} alt={region.city.imageAlt} loading="lazy" />
        <span className="city-region-shade" />
        <span className="city-region-tile-copy"><small>{region.name}</small><strong>{region.city.name}</strong><span>Explore events <b aria-hidden="true">→</b></span></span>
      </a>)}
    </div>
    {otherCities.length > 0 && <section className="city-directory-more">
      <h2>More cities</h2>
      <div>{otherCities.map((city) => <a href={`/cities/${city.slug}`} key={city.slug}>{city.name}<span>{city.region}</span></a>)}</div>
    </section>}
    <details className="city-image-credits">
      <summary>City photo credits and licenses</summary>
      <ul>{cityImageAttributions.map((credit) => <li key={credit.imageKey}>
        <strong>{credit.city}</strong>: <a href={credit.sourceUrl} target="_blank" rel="noreferrer">{credit.file}</a> by {credit.author} · <a href={credit.licenseUrl} target="_blank" rel="noreferrer">{credit.license}</a>
      </li>)}</ul>
    </details>
  </main>
}
