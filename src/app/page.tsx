'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, MapPin, Search, Store, Wrench } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { apiJson } from '@/lib/api'
import { StoreShowcase } from '@/components/marketplace/store-showcase'

export default function Home() {
  const router = useRouter()
  const { state } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [heroImage, setHeroImage] = useState('')
  const [heroCaption, setHeroCaption] = useState('Closer than you think.')

  useEffect(() => {
    if (!state.isLoading && state.isAuthenticated) router.replace('/marketplace')
  }, [state.isLoading, state.isAuthenticated, router])

  useEffect(() => {
    let active = true
    Promise.allSettled([
      apiJson<{ products: Array<{ name?: string; images?: string[]; image_url?: string }> }>('/commerce/products', { params: { limit: 8, offset: 0, stock_status: 'in_stock' } }),
      apiJson<{ stores: Array<{ store_name?: string; store_image_url?: string | null }> }>('/vendors/stores', { params: { page: 1, limit: 8 } }),
    ]).then(([productResult, storeResult]) => {
      if (!active) return
      const products = productResult.status === 'fulfilled' ? productResult.value.products || [] : []
      const stores = storeResult.status === 'fulfilled' ? storeResult.value.stores || [] : []
      const product = products.find((item) => item.images?.[0] || item.image_url)
      const store = stores.find((item) => item.store_image_url)
      const image = product?.images?.[0] || product?.image_url || store?.store_image_url || ''
      if (image) setHeroImage(image)
      if (product?.name) setHeroCaption(product.name)
      else if (store?.store_name) setHeroCaption(store.store_name)
    })
    return () => { active = false }
  }, [])

  if (state.isLoading || state.isAuthenticated) return null

  return (
    <div className="home-editorial">
      <section className="home-editorial-hero">
        <div className="container home-editorial-grid">
          <div className="home-editorial-copy">
            <p className="editorial-eyebrow"><MapPin size={13} /> LOCAL FINDS. REAL PEOPLE. YOUR AREA.</p>
            <h1>Your neighbourhood<br /><em>has more to offer.</em></h1>
            <p className="home-editorial-lede">Discover independent stores, products and useful services around you. Find the right people nearby, then buy or book with clarity.</p>
            <form role="search" aria-label="Search Kamba" className="home-editorial-search" onSubmit={(event) => {
              event.preventDefault()
              const query = searchTerm.trim()
              if (query) router.push('/search?q=' + encodeURIComponent(query))
            }}>
              <label className="sr-only" htmlFor="home-search">Search products, stores and services</label>
              <input id="home-search" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="What are you looking for?" />
              <button type="submit" aria-label="Search"><Search size={19} /></button>
            </form>
            <div className="home-editorial-links"><Link href="/marketplace/stores"><Store size={15} /> Browse stores <ArrowRight size={14} /></Link><Link href="/marketplace/services"><Wrench size={15} /> Find a service <ArrowRight size={14} /></Link></div>
          </div>
          <div className="home-editorial-aside">
            <div className="home-editorial-aside-image" style={heroImage ? { backgroundImage: `linear-gradient(0deg,#17251caa,transparent 62%),url("${heroImage}")` } : undefined}><div><span>THE LOCAL EDIT · {heroCaption.toUpperCase()}</span><strong>Closer than<br />you think.</strong></div></div>
            <div className="home-editorial-aside-note"><span>MADE FOR YOUR NEIGHBOURHOOD</span><p>Shop nearby. Discover new places. Keep good things local.</p></div>
          </div>
        </div>
      </section>
      <StoreShowcase />
    </div>
  )
}
