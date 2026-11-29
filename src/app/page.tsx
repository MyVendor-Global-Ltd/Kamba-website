'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, MapPin, Search, Store, Wrench } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { StoreShowcase } from '@/components/marketplace/store-showcase'

export default function Home() {
  const router = useRouter()
  const { state } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    if (!state.isLoading && state.isAuthenticated) router.replace('/marketplace')
  }, [state.isLoading, state.isAuthenticated, router])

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
            <div className="home-editorial-aside-image"><div><span>THE LOCAL EDIT</span><strong>Closer than<br />you think.</strong></div></div>
            <div className="home-editorial-aside-note"><span>MADE FOR YOUR NEIGHBOURHOOD</span><p>Shop nearby. Discover new places. Keep good things local.</p></div>
          </div>
        </div>
      </section>
      <StoreShowcase />
    </div>
  )
}
