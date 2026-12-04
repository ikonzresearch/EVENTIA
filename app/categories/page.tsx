import { categories } from '@/lib/catalog-data'
import { getCategoryImageKey, getEventImageSrcSet, getEventImageUrl } from '@/lib/event-imagery'

export default function CategoriesPage() {
  return <main className="directory-page">
    <p className="section-kicker">FIND YOUR SCENE</p>
    <h1>Explore categories</h1>
    <div className="directory-grid">{categories.map((category, i) => {
      const image = getCategoryImageKey(category.slug)
      return <a key={category.slug} className={`directory-tile directory-photo-tile tone-${i % 5}`} href={`/categories/${category.slug}`}>
        <img src={getEventImageUrl(image, 1280)} srcSet={getEventImageSrcSet(image)} sizes="(max-width: 680px) 45vw, (max-width: 1000px) 30vw, 22vw" alt="" loading="lazy" />
        <span className="directory-photo-shade" />
        <span>{category.name}</span><p>{category.description}</p><strong>Explore →</strong>
      </a>
    })}</div>
  </main>
}
