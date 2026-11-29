'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { apiJson } from '@/lib/api'
import type { Product } from '@/types/commerce'

type PublicStore = {
  id: string
  store_name: string
  slug: string
  store_image_url?: string | null
  business_profiles?: { business_slug?: string | null }
}
type PublicService = {
  id: string
  service_title: string
  slug: string
  service_images?: string[] | null
}
type PublicCategory = { category: string }
type ShowcaseProduct = Product & { images?: string[]; store_slug?: string; store_id?: string; business_slug?: string | null }

type ShowcaseImage = {
  id: string
  title: string
  href: string
  image: string
}

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export function StoreShowcase() {
  const [cards, setCards] = useState<ShowcaseImage[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function loadShowcase() {
      const [storesResult, servicesResult, productsResult, categoriesResult] = await Promise.allSettled([
        apiJson<{ stores: PublicStore[] }>('/vendors/stores', { params: { page: 1, limit: 60 } }),
        apiJson<{ services: PublicService[] }>('/vendors/services', { params: { page: 1, limit: 60 } }),
        apiJson<{ products: ShowcaseProduct[] }>('/commerce/products', { params: { limit: 100, offset: 0, stock_status: 'in_stock' } }),
        apiJson<{ categories: PublicCategory[] }>('/marketplace/categories'),
      ])

      if (cancelled) return

      const stores = storesResult.status === 'fulfilled' ? (storesResult.value.stores || []) : []
      const services = servicesResult.status === 'fulfilled' ? (servicesResult.value.services || []) : []
      const products = productsResult.status === 'fulfilled' ? (productsResult.value.products || []) : []
      const categories = categoriesResult.status === 'fulfilled' ? (categoriesResult.value.categories || []) : []

      const availableProducts = products
        .filter((product) => product.is_available !== false && product.stock_quantity > 0)
        .map((product) => ({ ...product, image_url: product.images?.[0] || product.image_url }))
      const businessSlugByStoreSlug = new Map<string, string>()
      stores.forEach((store) => {
        const businessSlug = store.business_profiles?.business_slug
        if (!businessSlug) return
        if (store.slug) businessSlugByStoreSlug.set(store.slug, businessSlug)
        if (store.id) businessSlugByStoreSlug.set(store.id, businessSlug)
      })

      const nextCards: ShowcaseImage[] = []

      stores.forEach((store) => {
        if (!store.slug || !store.store_image_url) return
        nextCards.push({
          id: 'store-' + store.id,
          title: store.store_name || 'Local store',
          href: '/store/' + encodeURIComponent(store.business_profiles?.business_slug || store.slug),
          image: store.store_image_url,
        })
      })

      availableProducts.forEach((product) => {
        if (!product.id || !product.image_url) return
        const businessSlug = product.business_slug || businessSlugByStoreSlug.get(product.store_slug || product.store_id || '')
        const href = businessSlug
          ? '/store/' + encodeURIComponent(businessSlug) + '?product=' + encodeURIComponent(product.id)
          : product.store_slug
            ? '/store/' + encodeURIComponent(product.store_slug) + '?product=' + encodeURIComponent(product.id)
            : '/marketplace/products/' + encodeURIComponent(product.id)
        nextCards.push({
          id: 'product-' + product.id,
          title: product.name || 'Explore this find',
          href,
          image: product.image_url,
        })
      })

      services.forEach((service) => {
        const image = service.service_images?.find(Boolean)
        if (!service.slug || !image) return
        nextCards.push({
          id: 'service-' + service.id,
          title: service.service_title || 'Local service',
          href: '/marketplace/services/' + service.slug,
          image,
        })
      })

      categories.forEach((entry) => {
        const name = entry.category || ''
        if (!name.trim()) return
        const image = availableProducts.find((product) => product.category?.toLowerCase() === name.toLowerCase() && product.image_url)?.image_url
        if (!image) return
        nextCards.push({
          id: 'category-' + slugify(name),
          title: name,
          href: '/marketplace/category/' + slugify(name),
          image,
        })
      })

      const uniqueCards = Array.from(new Map(nextCards.map((card) => [card.id, card])).values())
      for (let index = uniqueCards.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1))
        ;[uniqueCards[index], uniqueCards[swapIndex]] = [uniqueCards[swapIndex], uniqueCards[index]]
      }

      if (!cancelled) {
        setCards(uniqueCards)
        setLoading(false)
      }
    }

    void loadShowcase()
    return () => { cancelled = true }
  }, [])

  const cylinderCards = useMemo(() => {
    if (cards.length >= 7) return cards.slice(0, 12)
    if (cards.length === 0) return []
    return Array.from({ length: Math.max(7, cards.length * 2) }, (_, index) => cards[index % cards.length])
  }, [cards])
  const angle = cylinderCards.length ? 360 / cylinderCards.length : 0

  return (
    <section className="editorial-cylinder" aria-label="Discover what is around you">
      <div className="editorial-cylinder-stage">
        {cylinderCards.length > 0 ? (
          <div
            className="editorial-cylinder-ring"
            style={{ '--cylinder-angle': angle + 'deg', '--cylinder-radius': 'clamp(245px, 34vw, 470px)' } as React.CSSProperties}
          >
            {cylinderCards.map((card, index) => (
              <Link
                key={card.id + '-' + index}
                href={card.href}
                className="editorial-cylinder-card"
                style={{ '--cylinder-rotation': index * angle + 'deg' } as React.CSSProperties}
                aria-label={card.title}
              >
                <img src={card.image} alt="" loading="lazy" />
              </Link>
            ))}
          </div>
        ) : (
          <div className="editorial-cylinder-empty" role="status">
            {loading ? 'Finding something good nearby…' : 'New finds are coming to Kamba.'}
          </div>
        )}
        <div className="editorial-cylinder-fade editorial-cylinder-fade--left" aria-hidden="true" />
        <div className="editorial-cylinder-fade editorial-cylinder-fade--right" aria-hidden="true" />
        <div className="editorial-cylinder-fade editorial-cylinder-fade--bottom" aria-hidden="true" />
      </div>

      <div className="editorial-cylinder-cta">
        <p className="editorial-cylinder-eyebrow">A little closer to home</p>
        <h2>There’s something good around you.</h2>
        <Link href="/marketplace/stores">
          Explore stores <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  )
}
