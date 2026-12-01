'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { ArrowRight, BriefcaseBusiness, Compass, MapPin, Package, Search, Store as StoreIcon } from 'lucide-react'
import { apiJson } from '@/lib/api'
import { formatKobo } from '@/lib/formatting'
import type { Product } from '@/types/commerce'
import type { ServiceProfile, Store } from '@/types/vendor'

type PublicStore = Store & { store_name?: string; store_image_url?: string | null; location_text?: string; business_profiles?: { business_slug?: string | null } | null }
type PublicService = ServiceProfile & { service_title?: string; business_profiles?: { business_name?: string | null; business_slug?: string | null; service_area_text?: string | null } | null }
type PublicProduct = Product & { store_slug?: string | null; business_slug?: string | null; images?: string[] }
type Kind = 'all' | 'stores' | 'services' | 'products'

function productImage(product: PublicProduct) { return product.images?.[0] || product.image_url }
function storeHref(store: PublicStore) { return `/store/${encodeURIComponent(store.business_profiles?.business_slug || store.slug)}` }
function productHref(product: PublicProduct, stores: PublicStore[]) {
  const owner = stores.find((store) => store.id === product.store_id || store.slug === product.store_slug)
  const slug = product.business_slug || product.store_slug || owner?.business_profiles?.business_slug || owner?.slug
  return slug ? `/store/${encodeURIComponent(slug)}?product=${encodeURIComponent(product.id)}` : `/marketplace/products/${encodeURIComponent(product.id)}`
}

export default function DiscoveryDirectory() {
  const searchParams = useSearchParams()
  const [kind, setKind] = useState<Kind>(() => {
    const initial = searchParams.get('type') as Kind | null
    return initial && ['all', 'stores', 'services', 'products'].includes(initial) ? initial : 'all'
  })
  const [query, setQuery] = useState(() => searchParams.get('q') || '')
  const [stores, setStores] = useState<PublicStore[]>([])
  const [services, setServices] = useState<PublicService[]>([])
  const [products, setProducts] = useState<PublicProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function load() {
      const results = await Promise.allSettled([
        apiJson<{ stores?: PublicStore[] }>('/vendors/stores', { params: { page: 1, limit: 100 } }),
        apiJson<{ services?: PublicService[] }>('/vendors/services', { params: { page: 1, limit: 100 } }),
        apiJson<{ products?: PublicProduct[] }>('/commerce/products', { params: { limit: 100, offset: 0, stock_status: 'in_stock' } }),
      ])
      if (cancelled) return
      setStores(results[0].status === 'fulfilled' ? results[0].value.stores || [] : [])
      setServices(results[1].status === 'fulfilled' ? results[1].value.services || [] : [])
      setProducts(results[2].status === 'fulfilled' ? results[2].value.products || [] : [])
      setHasError(results.every((result) => result.status === 'rejected'))
      setLoading(false)
    }
    void load()
    return () => { cancelled = true }
  }, [])

  const term = query.trim().toLowerCase()
  const filteredStores = useMemo(() => stores.filter((store) => !term || [store.name, store.store_name, store.description, store.category, store.city, store.state].some((value) => value?.toLowerCase().includes(term))), [stores, term])
  const filteredServices = useMemo(() => services.filter((service) => !term || [service.name, service.service_title, service.description, service.category, service.city, service.state].some((value) => value?.toLowerCase().includes(term))), [services, term])
  const filteredProducts = useMemo(() => products.filter((product) => !term || [product.name, product.description, product.category, product.store_name].some((value) => value?.toLowerCase().includes(term))), [products, term])
  const visibleCount = (kind === 'stores' ? filteredStores.length : kind === 'services' ? filteredServices.length : kind === 'products' ? filteredProducts.length : filteredStores.length + filteredServices.length + filteredProducts.length)

  const filterOptions: Array<{ key: Kind; label: string; count?: number }> = [
    { key: 'all', label: 'Everything' },
    { key: 'stores', label: 'Stores', count: filteredStores.length },
    { key: 'services', label: 'Services', count: filteredServices.length },
    { key: 'products', label: 'Products', count: filteredProducts.length },
  ]

  return (
    <main className="network-discovery-page">
      <section className="network-discovery-hero"><div className="container network-discovery-grid"><div><p className="network-eyebrow"><Compass aria-hidden="true" /> KAMBA / DISCOVERY</p><h1>Look around.<br /><em>Find your fit.</em></h1><p>Independent stores, useful services and products from people building something of their own. Explore the network at your pace.</p><label className="network-search network-search--dark"><Search aria-hidden="true" /><span className="sr-only">Search discovery</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search a store, service or product" /></label></div><div className="network-discovery-art"><img src="/kamba-hero-community.jpg" alt="A warm local storefront surrounded by plants" /><div><span>THE NETWORK IS MADE OF PEOPLE</span><strong>There is more to discover nearby.</strong></div></div></div></section>

      <section className="container network-discovery-content"><div className="network-filter-row" role="tablist" aria-label="Filter discovery results">{filterOptions.map((option) => <button key={option.key} type="button" role="tab" aria-selected={kind === option.key} className={kind === option.key ? 'is-active' : ''} onClick={() => setKind(option.key)}>{option.label}{typeof option.count === 'number' && <span>{option.count}</span>}</button>)}</div>
        <div className="network-results-heading"><div><p className="network-eyebrow">{query ? `MATCHES FOR “${query}”` : 'A CONNECTED LOCAL GUIDE'}</p><h2>{kind === 'all' ? 'Find something worth opening.' : filterOptions.find((option) => option.key === kind)?.label}</h2></div><span>{loading ? 'Loading the network…' : `${visibleCount} ${visibleCount === 1 ? 'result' : 'results'}`}</span></div>

        {hasError && !loading && <div className="network-inline-state" role="alert"><Compass aria-hidden="true" /><div><strong>Discovery is temporarily unavailable.</strong><p>Try again shortly. The rest of Kamba is still available from the navigation.</p></div></div>}
        {loading ? <div className="network-discovery-grid-cards">{[1, 2, 3, 4, 5, 6].map((item) => <div key={item} className="network-skeleton network-skeleton--tall" />)}</div> : visibleCount ? <div className="network-discovery-grid-cards">
          {(kind === 'all' || kind === 'stores') && filteredStores.map((store) => <Link key={`store-${store.id}`} href={storeHref(store)} className="network-discovery-card"><div className="network-card-image">{store.store_image_url ? <img src={store.store_image_url} alt={store.store_name || store.name} loading="lazy" /> : <div className="network-image-fallback"><StoreIcon aria-hidden="true" /></div>}<span>STORE</span></div><div className="network-discovery-card-copy"><p>{store.category || 'Independent business'}</p><h3>{store.store_name || store.name}</h3><span><MapPin aria-hidden="true" />{[store.city || store.location_text, store.state].filter(Boolean).join(', ') || 'Location on store profile'}</span><ArrowRight aria-hidden="true" /></div></Link>)}
          {(kind === 'all' || kind === 'services') && filteredServices.map((service) => <Link key={`service-${service.id}`} href={service.business_profiles?.business_slug ? `/store/${encodeURIComponent(service.business_profiles.business_slug)}#services` : `/marketplace/services/${encodeURIComponent(service.slug)}`} className="network-discovery-card network-discovery-card--service"><div className="network-service-mark"><BriefcaseBusiness aria-hidden="true" /><span>SERVICE</span></div><div className="network-discovery-card-copy"><p>{service.category || 'Local service'}</p><h3>{service.service_title || service.name}</h3><span>{service.business_profiles?.service_area_text || [service.city, service.state].filter(Boolean).join(', ') || 'Service area on profile'}</span><ArrowRight aria-hidden="true" /></div></Link>)}
          {(kind === 'all' || kind === 'products') && filteredProducts.map((product) => <Link key={`product-${product.id}`} href={productHref(product, stores)} className="network-discovery-card"><div className="network-card-image">{productImage(product) ? <img src={productImage(product)} alt={product.name} loading="lazy" /> : <div className="network-image-fallback"><Package aria-hidden="true" /></div>}<span>PRODUCT</span></div><div className="network-discovery-card-copy"><p>{product.category || 'Local find'}</p><h3>{product.name}</h3><span>{product.store_name || 'See the owning store'}</span><strong>{formatKobo(product.price)}</strong><ArrowRight aria-hidden="true" /></div></Link>)}
        </div> : <div className="network-empty network-empty--wide"><StoreIcon aria-hidden="true" /><h3>Nothing matches this view yet.</h3><p>Try another word or browse the full network.</p><button type="button" onClick={() => { setQuery(''); setKind('all') }}>Show everything</button></div>}
      </section>

      <section className="network-owner network-owner--discovery container"><div><p className="network-eyebrow">SEE SOMETHING MISSING?</p><h2>Open a store and let people <em>find you.</em></h2><p>Opening your Kamba store is free during launch. Bring your products, services and story into the network.</p><Link href="/sell" className="network-button network-button--dark">Open your store <ArrowRight aria-hidden="true" /></Link></div><div className="network-owner-aside"><StoreIcon aria-hidden="true" /><strong>Your own place on the internet.</strong></div></section>
    </main>
  )
}
