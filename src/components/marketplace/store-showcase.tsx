'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, MapPin, Package, Store as StoreIcon, Wrench } from 'lucide-react'
import { apiJson } from '@/lib/api'
import type { Product } from '@/types/commerce'
import { formatKobo } from '@/lib/formatting'

type PublicStore = {
  id: string
  store_name: string
  slug: string
  category?: string
  location_text?: string
  store_image_url?: string | null
  business_profiles?: { business_slug?: string | null }
}
type PublicService = {
  id: string
  service_title: string
  slug: string
  category?: string
  price_range?: string
  service_images?: string[] | null
  location_text?: string
  business_profiles?: { service_area_text?: string }
}
type ShowcaseProduct = Product & { images?: string[]; store_slug?: string; store_id?: string; business_slug?: string | null }
type Category = { category: string; store_count: number }
type StoreCard = { id: string; name: string; href: string; image?: string; category?: string; location?: string }
type ProductCard = { id: string; name: string; href: string; image?: string; price: number; store?: string }
type ServiceCard = { id: string; name: string; href: string; image?: string; category?: string; location?: string }

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function EditorialImage({ src, alt, className = '' }: { src?: string; alt: string; className?: string }) {
  return <div className={'editorial-image ' + className}>
    {src ? <img src={src} alt={alt} loading="lazy" /> : <div className="editorial-image-fallback"><Package aria-hidden="true" /></div>}
  </div>
}

export function StoreShowcase() {
  const [stores, setStores] = useState<StoreCard[]>([])
  const [products, setProducts] = useState<ProductCard[]>([])
  const [services, setServices] = useState<ServiceCard[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function loadCatalog() {
      const [storesResult, servicesResult, productsResult] = await Promise.allSettled([
        apiJson<{ stores: PublicStore[] }>('/vendors/stores', { params: { page: 1, limit: 12 } }),
        apiJson<{ services: PublicService[] }>('/vendors/services', { params: { page: 1, limit: 8 } }),
        apiJson<{ products: ShowcaseProduct[] }>('/commerce/products', { params: { limit: 16, offset: 0, stock_status: 'in_stock' } }),
      ])
      if (cancelled) return
      const rawStores = storesResult.status === 'fulfilled' ? storesResult.value.stores || [] : []
      const rawProducts = productsResult.status === 'fulfilled' ? productsResult.value.products || [] : []
      const rawServices = servicesResult.status === 'fulfilled' ? servicesResult.value.services || [] : []
      const slugByStore = new Map<string, string>()
      rawStores.forEach((store) => {
        const businessSlug = store.business_profiles?.business_slug
        if (businessSlug) {
          slugByStore.set(store.slug, businessSlug)
          slugByStore.set(store.id, businessSlug)
        }
      })
      const categoryCounts = new Map<string, number>()
      rawStores.forEach((store) => {
        const category = store.category?.trim()
        if (category) categoryCounts.set(category, (categoryCounts.get(category) || 0) + 1)
      })
      setCategories(Array.from(categoryCounts.entries())
        .map(([category, store_count]) => ({ category, store_count }))
        .sort((a, b) => b.store_count - a.store_count)
        .slice(0, 8))
      setStores(rawStores.filter((store) => store.slug).slice(0, 8).map((store) => ({
        id: store.id,
        name: store.store_name || 'Local store',
        href: '/store/' + encodeURIComponent(store.business_profiles?.business_slug || store.slug),
        image: store.store_image_url || undefined,
        category: store.category,
        location: store.location_text,
      })))
      setProducts(rawProducts.filter((product) => product.id && product.stock_quantity > 0).slice(0, 8).map((product) => {
        const slug = product.business_slug || (product.store_slug ? slugByStore.get(product.store_slug) : undefined) || (product.store_id ? slugByStore.get(product.store_id) : undefined) || product.store_slug
        return {
          id: product.id,
          name: product.name,
          href: slug ? '/store/' + encodeURIComponent(slug) + '?product=' + encodeURIComponent(product.id) : '/marketplace/products/' + encodeURIComponent(product.id),
          image: product.images?.[0] || product.image_url,
          price: product.price,
          store: product.store_name,
        }
      }))
      setServices(rawServices.filter((service) => service.slug).slice(0, 4).map((service) => ({
        id: service.id,
        name: service.service_title || 'Local service',
        href: '/marketplace/services/' + encodeURIComponent(service.slug),
        image: service.service_images?.[0] || undefined,
        category: service.category,
        location: service.location_text || service.business_profiles?.service_area_text,
      })))
      setCategories(rawCategories.filter((entry) => entry.category?.trim()).slice(0, 8))
      setLoading(false)
    }
    void loadCatalog()
    return () => { cancelled = true }
  }, [])

  const relatedCategories = useMemo(() => categories.slice(0, 5), [categories])

  return (
    <section className="editorial-catalog" aria-labelledby="editorial-catalog-title">
      <div className="container">
        <div className="editorial-catalog-intro">
          <div>
            <p className="editorial-eyebrow">THE KAMBA DIRECTORY · 01</p>
            <h2 id="editorial-catalog-title">A good place<br /><em>to start looking.</em></h2>
            <p>Independent stores, thoughtful finds and useful services — all closer to home.</p>
          </div>
          <span className="editorial-index">01 — 04</span>
        </div>

        <div className="editorial-section-head">
          <div><p className="editorial-eyebrow">BROWSE BY INTEREST</p><h3>Find your kind of thing.</h3></div>
          <Link href="/marketplace/stores" className="editorial-text-link">All categories <ArrowUpRight size={15} /></Link>
        </div>
        <div className="editorial-category-grid">
          {categories.slice(0, 4).map((category, index) => (
            <Link key={category.category} href={'/marketplace/stores?category=' + encodeURIComponent(category.category)} className={'editorial-category editorial-category--' + index}>
              <span className="editorial-category-count">{String(category.store_count || 0).padStart(2, '0')} STORES</span>
              <span className="editorial-category-name">{category.category}</span>
              <ArrowUpRight className="editorial-category-arrow" size={18} />
            </Link>
          ))}
          {!loading && categories.length === 0 && <Link href="/marketplace/stores" className="editorial-category editorial-category--empty"><span className="editorial-category-name">Explore all stores</span><ArrowUpRight size={18} /></Link>}
        </div>

        <div className="editorial-section-head editorial-section-head--stores">
          <div><p className="editorial-eyebrow">THE PEOPLE BEHIND THE FINDS · 02</p><h3>Stores worth a look.</h3></div>
          <Link href="/marketplace/stores" className="editorial-text-link">Explore stores <ArrowUpRight size={15} /></Link>
        </div>
        {stores.length > 0 ? <div className="editorial-store-grid">
          {stores.slice(0, 4).map((store, index) => <Link key={store.id} href={store.href} className={'editorial-store-card editorial-store-card--' + index}>
            <EditorialImage src={store.image} alt={store.name} />
            <div className="editorial-store-meta"><div><span>{store.category || 'INDEPENDENT STORE'}</span><h4>{store.name}</h4>{store.location && <p><MapPin size={12} />{store.location}</p>}</div><ArrowUpRight size={18} /></div>
          </Link>)}
        </div> : <div className="editorial-empty">{loading ? 'Finding stores around you…' : 'New stores will appear here as local businesses join Kamba.'}</div>}

        <div className="editorial-product-section">
          <div className="editorial-section-head">
            <div><p className="editorial-eyebrow">A FEW THINGS TO CATCH YOUR EYE · 03</p><h3>Good finds, picked out.</h3></div>
            <Link href="/marketplace/products" className="editorial-text-link">Browse products <ArrowUpRight size={15} /></Link>
          </div>
          {products.length > 0 ? <div className="editorial-product-grid">
            {products.slice(0, 4).map((product) => <Link key={product.id} href={product.href} className="editorial-product-card">
              <EditorialImage src={product.image} alt={product.name} />
              <div className="editorial-product-meta"><h4>{product.name}</h4><strong>{formatKobo(product.price)}</strong></div>
              {product.store && <p>{product.store}</p>}
            </Link>)}
          </div> : <div className="editorial-empty">{loading ? 'Finding products…' : 'Product picks will appear as stores add their listings.'}</div>}
        </div>

        {services.length > 0 && <div className="editorial-service-section">
          <div className="editorial-service-heading"><div><p className="editorial-eyebrow">MORE THAN SHOPPING · 04</p><h3>People who know<br /><em>how to get it done.</em></h3></div><Link href="/marketplace/services" className="editorial-text-link">Explore services <ArrowUpRight size={15} /></Link></div>
          <div className="editorial-service-grid">{services.slice(0, 3).map((service) => <Link key={service.id} href={service.href} className="editorial-service-card">
            <EditorialImage src={service.image} alt={service.name} />
            <div><span>{service.category || 'LOCAL SERVICE'}</span><h4>{service.name}</h4><p>{service.location || 'Available on Kamba'}</p></div><ArrowUpRight size={17} />
          </Link>)}</div>
        </div>}

        <div className="editorial-related">
          <div><p className="editorial-eyebrow">KEEP EXPLORING</p><h3>You may also like.</h3><p>Found something in one category? There may be something useful just next door.</p></div>
          <div className="editorial-related-links">{relatedCategories.map((category) => <Link key={category.category} href={'/marketplace/stores?category=' + encodeURIComponent(category.category)}>{category.category}<ArrowUpRight size={14} /></Link>)}</div>
        </div>
      </div>

      <div className="editorial-cta-wrap">
        <div className="editorial-cta container">
          <div><p className="editorial-eyebrow">YOUR AREA. YOUR PEOPLE.</p><h3>There is more around you.</h3><p>Take a look through independent stores, explore by category, or find a nearby place to start.</p></div>
          <Link href="/marketplace/stores" className="editorial-cta-button">Explore stores <ArrowRight size={17} /></Link>
        </div>
      </div>
    </section>
  )
}
