'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowUpRight, MapPin, Search, SlidersHorizontal, Store as StoreIcon } from 'lucide-react'
import { apiJson } from '@/lib/api'
import { useLocation } from '@/hooks/useLocation'
import type { Store } from '@/types/vendor'
import { formatDistance } from '@/lib/haversine'

type MarketplaceStore = Store & {
  store_name?: string
  store_image_url?: string | null
  location_text?: string
  business_profiles?: { business_slug?: string | null } | null
  vendor_profiles?: { is_verified?: boolean; verification_tier?: string }
}

export default function StoresPage() {
  const [stores, setStores] = useState<MarketplaceStore[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [category, setCategory] = useState(() => typeof window === 'undefined' ? 'All' : new URLSearchParams(window.location.search).get('category') || 'All')
  const [query, setQuery] = useState('')
  const [nearbyOnly, setNearbyOnly] = useState(false)
  const { coords, getLocation, loading: locating, error: locationError } = useLocation()

  const loadStores = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiJson<{ stores: MarketplaceStore[] }>('/vendors/stores', {
        params: {
          page: 1,
          limit: 100,
          lat: coords?.lat,
          lng: coords?.lng,
          radius: coords ? 25 : undefined,
        },
      })
      setStores(data.stores || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load stores.')
    } finally {
      setLoading(false)
    }
  }, [coords])

  // This effect synchronizes the directory with the API and location context.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void loadStores() }, [loadStores])

  const categories = useMemo(() => ['All', ...Array.from(new Set(stores.map((store) => store.category).filter(Boolean) as string[])).sort()], [stores])
  const visibleStores = useMemo(() => {
    const term = query.trim().toLowerCase()
    return stores.filter((store) => {
      const storeCategory = (store.category || '').toLowerCase()
      const matchesCategory = category === 'All' || storeCategory === category.toLowerCase()
      const matchesQuery = !term || [store.name, store.store_name, store.description, store.category, store.city, store.state].some((value) => value?.toLowerCase().includes(term))
      const matchesNearby = !nearbyOnly || !coords || typeof store.distance_km === 'number'
      return matchesCategory && matchesQuery && matchesNearby
    }).sort((a, b) => nearbyOnly ? (a.distance_km ?? Infinity) - (b.distance_km ?? Infinity) : 0)
  }, [stores, category, query, nearbyOnly, coords])

  const activateNearby = () => {
    setNearbyOnly(true)
    if (!coords) getLocation()
  }

  return (
    <div className="store-directory">
      <div className="container">
        <header className="store-directory-hero">
          <div className="store-directory-hero-copy"><p className="editorial-eyebrow">THE KAMBA DIRECTORY</p><h1>Find a store<br /><em>that feels close.</em></h1><p>Browse independent shops by what you love, or see what is around your corner. Every store has its own story, products and people.</p></div>
          <div className="store-directory-hero-visual"><img src="/kamba-hero-market.jpg" alt="A selection of local products and everyday finds" /><div className="store-directory-hero-note"><StoreIcon size={25} /><span>LOCAL BUSINESSES</span><strong>{stores.length.toLocaleString()} stores to explore</strong></div></div>
        </header>

        <div className="store-directory-controls">
          <label className="store-directory-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search store names, categories or places" /></label>
          <button type="button" className={nearbyOnly ? 'is-active' : ''} onClick={activateNearby} disabled={locating}><MapPin size={16} />{locating ? 'Finding you…' : 'Closest to me'}</button>
        </div>
        {locationError && nearbyOnly && <p className="store-directory-note" role="status">Location access is needed to sort stores by distance. You can still browse all stores by category.</p>}
        <nav className="store-directory-categories" aria-label="Filter stores by category"><SlidersHorizontal size={15} />{categories.map((item) => <button key={item} type="button" onClick={() => setCategory(item)} className={category === item ? 'is-active' : ''}>{item}</button>)}</nav>
        <div className="store-directory-results-head"><div><p className="editorial-eyebrow">BROWSE THE COLLECTION</p><h2>{category === 'All' ? 'Independent stores.' : category + ' stores.'}</h2></div><span>{visibleStores.length} {visibleStores.length === 1 ? 'store' : 'stores'}</span></div>

        {error && <div className="store-directory-error" role="alert">{error}</div>}
        {loading ? <div className="store-directory-grid">{[...Array(6)].map((_, index) => <div className="store-directory-skeleton" key={index} />)}</div> :
          visibleStores.length > 0 ? <div className="store-directory-grid">{visibleStores.map((store, index) => {
            const href = '/store/' + encodeURIComponent(store.business_profiles?.business_slug || store.slug)
            const image = store.store_image_url || store.logo_url
            return <Link key={store.id} href={href} className={'store-directory-card store-directory-card--' + (index % 3)}>
              <div className="store-directory-image">{image ? <img src={image} alt={store.store_name || store.name} loading="lazy" /> : <div><StoreIcon size={32} /></div>}<span>{store.category || 'LOCAL STORE'}</span></div>
              <div className="store-directory-card-meta"><div><h3>{store.store_name || store.name}</h3><p>{[store.city || store.location_text, store.state].filter(Boolean).join(', ') || 'On Kamba'}</p>{typeof store.distance_km === 'number' && <small><MapPin size={12} />{formatDistance(store.distance_km)} away</small>}</div><ArrowUpRight size={18} /></div>
            </Link>
          })}</div> : <div className="store-directory-empty"><StoreIcon size={28} /><h3>No stores match this view yet.</h3><p>Try another category or clear your search.</p><button type="button" onClick={() => { setCategory('All'); setQuery(''); setNearbyOnly(false) }}>Show all stores</button></div>}
      </div>
    </div>
  )
}
