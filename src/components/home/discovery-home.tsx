'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, BriefcaseBusiness, Compass, MapPin, Package, Search, Store as StoreIcon } from 'lucide-react'
import { apiJson } from '@/lib/api'
import { formatKobo } from '@/lib/formatting'
import type { Product } from '@/types/commerce'
import type { ServiceProfile, Store } from '@/types/vendor'

type PublicStore = Store & {
  store_name?: string
  store_image_url?: string | null
  location_text?: string
  business_profiles?: { business_slug?: string | null } | null
}

type PublicService = ServiceProfile & {
  service_title?: string
  business_profiles?: { business_name?: string | null; business_slug?: string | null; service_area_text?: string | null } | null
}

type PublicProduct = Product & {
  store_slug?: string | null
  business_slug?: string | null
  images?: string[]
}

type PublicCategory = { category: string; product_count?: number }

type HomeContent = {
  stores: PublicStore[]
  services: PublicService[]
  products: PublicProduct[]
  categories: PublicCategory[]
  error: boolean
}

const heroStories = [
  { image: '/kamba-hero-market.jpg', label: 'STORES AROUND YOU', title: 'Good finds are closer than you think.' },
  { image: '/kamba-hero-community.jpg', label: 'YOUR COMMUNITY', title: 'Meet the places that make your area feel like home.' },
  { image: '/kamba-hero-craft.jpg', label: 'LOCAL TALENT', title: 'Find people who know how to make things better.' },
]

const fallbackCategories = [
  { label: 'Everyday finds', query: 'Everyday finds', tone: 'sage' },
  { label: 'Style & fashion', query: 'Fashion', tone: 'clay' },
  { label: 'Home & study', query: 'Home & Living', tone: 'gold' },
  { label: 'Useful services', query: 'services', tone: 'ink' },
]

function storeHref(store: PublicStore) {
  return `/store/${encodeURIComponent(store.business_profiles?.business_slug || store.slug)}`
}

function productHref(product: PublicProduct, stores: PublicStore[]) {
  const owner = stores.find((store) => store.id === product.store_id || store.slug === product.store_slug)
  const slug = product.business_slug || product.store_slug || owner?.business_profiles?.business_slug || owner?.slug
  return slug ? `/store/${encodeURIComponent(slug)}?product=${encodeURIComponent(product.id)}` : `/marketplace/products/${encodeURIComponent(product.id)}`
}

function imageForProduct(product: PublicProduct) {
  return product.images?.[0] || product.image_url
}

export default function DiscoveryHome() {
  const router = useRouter()
  const [activeStory, setActiveStory] = useState(0)
  const [query, setQuery] = useState('')
  const [content, setContent] = useState<HomeContent>({ stores: [], services: [], products: [], categories: [], error: false })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      const results = await Promise.allSettled([
        apiJson<{ stores?: PublicStore[] }>('/vendors/stores', { params: { page: 1, limit: 8 } }),
        apiJson<{ services?: PublicService[] }>('/vendors/services', { params: { page: 1, limit: 8 } }),
        apiJson<{ products?: PublicProduct[] }>('/commerce/products', { params: { limit: 8, offset: 0, stock_status: 'in_stock' } }),
        apiJson<{ categories?: PublicCategory[] }>('/marketplace/categories'),
      ])
      if (cancelled) return
      const [storesResult, servicesResult, productsResult, categoriesResult] = results
      setContent({
        stores: storesResult.status === 'fulfilled' ? storesResult.value.stores || [] : [],
        services: servicesResult.status === 'fulfilled' ? servicesResult.value.services || [] : [],
        products: productsResult.status === 'fulfilled' ? productsResult.value.products || [] : [],
        categories: categoriesResult.status === 'fulfilled' ? categoriesResult.value.categories || [] : [],
        error: results.every((result) => result.status === 'rejected'),
      })
      setLoading(false)
    }
    void load()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    const timer = window.setInterval(() => setActiveStory((story) => (story + 1) % heroStories.length), 5600)
    return () => window.clearInterval(timer)
  }, [])

  const categoryCards = useMemo(() => {
    if (content.categories.length) {
      return content.categories.slice(0, 4).map((item, index) => ({
        label: item.category,
        query: item.category,
        count: typeof item.product_count === 'number' ? `${item.product_count} ${item.product_count === 1 ? 'find' : 'finds'}` : 'Browse the category',
        tone: fallbackCategories[index % fallbackCategories.length].tone,
      }))
    }
    return fallbackCategories.map((item) => ({ ...item, count: 'Explore the network' }))
  }, [content.categories])

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = query.trim()
    if (trimmed) router.push(`/search?q=${encodeURIComponent(trimmed)}`)
  }

  return (
    <div className="network-home">
      <section className="network-hero" aria-labelledby="network-home-title">
        <div className="container network-hero-grid">
          <div className="network-hero-copy" data-scroll-reveal>
            <p className="network-eyebrow"><Compass aria-hidden="true" /> ONE NETWORK, MANY INDEPENDENT STORES</p>
            <h1 id="network-home-title">Find what your community <em>offers.</em></h1>
            <p className="network-hero-lede">Kamba gives every business its own place online, then helps people around it discover the products, services and useful work already close by.</p>
            <form className="network-search" role="search" onSubmit={submitSearch}>
              <Search aria-hidden="true" />
              <label className="sr-only" htmlFor="network-home-search">Search stores, products and services</label>
              <input id="network-home-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search stores, products or services" />
              <button type="submit">Search</button>
            </form>
            <div className="network-hero-actions">
              <Link href="/stores" className="network-button network-button--primary">Explore stores <ArrowRight aria-hidden="true" /></Link>
              <Link href="/sell" className="network-button network-button--quiet">Open your store</Link>
            </div>
            <div className="network-hero-note"><span>Made for Nigeria</span><span>Browse first</span><span>Buy or enquire when ready</span></div>
          </div>

          <div className="network-hero-art" data-scroll-reveal>
            <div className="network-hero-image">
              {heroStories.map((story, index) => <img key={story.image} src={story.image} alt="" className={index === activeStory ? 'is-active' : ''} aria-hidden={index !== activeStory} />)}
              <div className="network-hero-overlay" />
              <div className="network-hero-caption"><span>{heroStories[activeStory].label}</span><strong>{heroStories[activeStory].title}</strong></div>
            </div>
            <div className="network-hero-index"><span>{String(activeStory + 1).padStart(2, '0')}</span><div>{heroStories.map((story, index) => <button key={story.image} type="button" aria-label={`Show story ${index + 1}`} aria-pressed={index === activeStory} onClick={() => setActiveStory(index)} className={index === activeStory ? 'is-active' : ''} />)}</div><span>03</span></div>
            <div className="network-hero-stamp"><MapPin aria-hidden="true" /><span>Close by<br /><strong>when it matters</strong></span></div>
          </div>
        </div>
      </section>

      <section className="network-intro container" aria-labelledby="network-intro-title" data-scroll-reveal>
        <div><p className="network-eyebrow">START WITH A FEELING</p><h2 id="network-intro-title">A better way to look around.</h2></div>
        <p>See the store, the person and the place behind what you find. Kamba is built for useful discovery, not an endless wall of listings.</p>
      </section>

      <section className="network-categories container" aria-labelledby="network-category-title" data-scroll-reveal>
        <div className="network-section-head"><div><p className="network-eyebrow">01 / BROWSE BY NEED</p><h2 id="network-category-title">Start somewhere <em>useful.</em></h2></div><Link href="/discover" className="network-text-link">See all discovery <ArrowRight aria-hidden="true" /></Link></div>
        <div className="network-category-grid">{categoryCards.map((category, index) => <Link key={category.label} href={`/search?q=${encodeURIComponent(category.query)}`} className={`network-category network-category--${category.tone}`}><span>0{index + 1}</span><strong>{category.label}</strong><small>{category.count}</small><ArrowRight aria-hidden="true" /></Link>)}</div>
      </section>

      <section className="network-band network-band--stores" aria-labelledby="network-stores-title" data-scroll-reveal>
        <div className="container"><div className="network-section-head"><div><p className="network-eyebrow">02 / INDEPENDENT STORES</p><h2 id="network-stores-title">Places worth <em>finding.</em></h2></div><Link href="/stores" className="network-text-link">Explore all stores <ArrowRight aria-hidden="true" /></Link></div>
          {loading ? <div className="network-card-grid network-card-grid--stores">{[1, 2, 3, 4].map((item) => <div key={item} className="network-skeleton" />)}</div> : content.stores.length ? <div className="network-card-grid network-card-grid--stores">{content.stores.slice(0, 4).map((store) => <Link href={storeHref(store)} key={store.id} className="network-store-card"><div className="network-card-image">{store.store_image_url ? <img src={store.store_image_url} alt={store.store_name || store.name} loading="lazy" /> : <div className="network-image-fallback"><StoreIcon aria-hidden="true" /></div>}<span>{store.category || 'LOCAL STORE'}</span></div><div className="network-card-copy"><div><h3>{store.store_name || store.name}</h3><p><MapPin aria-hidden="true" />{[store.city || store.location_text, store.state].filter(Boolean).join(', ') || 'Location shared on store profile'}</p></div><ArrowRight aria-hidden="true" /></div></Link>)}</div> : <div className="network-empty"><StoreIcon aria-hidden="true" /><p>Stores will appear here as businesses join the network.</p><Link href="/stores">Browse the directory</Link></div>}
        </div>
      </section>

      <section className="network-discover container" aria-labelledby="network-discover-title" data-scroll-reveal>
        <div className="network-section-head"><div><p className="network-eyebrow">03 / SOMETHING NEW</p><h2 id="network-discover-title">A little of <em>everything.</em></h2></div><Link href="/discover" className="network-text-link">Open discovery <ArrowRight aria-hidden="true" /></Link></div>
        <div className="network-mixed-grid">
          {content.products.slice(0, 3).map((product) => <Link href={productHref(product, content.stores)} key={product.id} className="network-product-card"><div className="network-card-image">{imageForProduct(product) ? <img src={imageForProduct(product)} alt={product.name} loading="lazy" /> : <div className="network-image-fallback"><Package aria-hidden="true" /></div>}<span>PRODUCT</span></div><div className="network-product-copy"><div><p>{product.category || 'Local find'}</p><h3>{product.name}</h3></div><strong>{formatKobo(product.price)}</strong></div></Link>)}
          {content.services.slice(0, 2).map((service) => <Link href={service.business_profiles?.business_slug ? `/store/${encodeURIComponent(service.business_profiles.business_slug)}#services` : `/marketplace/services/${encodeURIComponent(service.slug)}`} key={service.id} className="network-service-card"><div className="network-service-mark"><BriefcaseBusiness aria-hidden="true" /></div><div><p>{service.category || 'SERVICE'}</p><h3>{service.service_title || service.name}</h3><span>{service.business_profiles?.service_area_text || service.city || service.state || 'Service details on profile'}</span></div><ArrowRight aria-hidden="true" /></Link>)}
          {!content.products.length && !content.services.length && !loading && <div className="network-empty network-empty--wide"><Compass aria-hidden="true" /><p>{content.error ? 'Discovery is taking a moment. Please try again shortly.' : 'New products and services will appear here as the network grows.'}</p><Link href="/discover">Open discovery</Link></div>}
        </div>
      </section>

      <section className="network-owner container" aria-labelledby="network-owner-title" data-scroll-reveal>
        <div className="network-owner-copy"><p className="network-eyebrow">FOR BUSINESS OWNERS</p><h2 id="network-owner-title">Your business deserves its own place <em>online.</em></h2><p>Open a store for free during launch, share it with anyone and let people around you find what you offer.</p><Link href="/sell" className="network-button network-button--dark">Open your store <ArrowRight aria-hidden="true" /></Link></div>
        <div className="network-owner-aside"><span>YOUR STORE</span><strong>One place for your products, services and story.</strong><div><StoreIcon aria-hidden="true" /><span>Free during launch</span></div></div>
      </section>

      <section className="network-trust container" aria-label="Kamba promise" data-scroll-reveal><span>01 / REAL STORES</span><span>02 / USEFUL DISCOVERY</span><span>03 / CLEAR NEXT STEPS</span><strong>Kamba makes it easier to find each other.</strong></section>
    </div>
  )
}
