'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, MapPin, Package, Search, Sparkles, Store, Wrench } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { StoreShowcase } from '@/components/marketplace/store-showcase'

const quickLinks = [
  { href: '/marketplace/products', label: 'Shop products', detail: 'Everyday finds from local stores', icon: Package },
  { href: '/marketplace/stores', label: 'Browse stores', detail: 'Discover businesses around your area', icon: Store },
  { href: '/marketplace/services', label: 'Find a service', detail: 'People who can help get it done', icon: Wrench },
]

export default function Home() {
  const router = useRouter()
  const { state } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    if (!state.isLoading && state.isAuthenticated) router.replace('/marketplace')
  }, [state.isLoading, state.isAuthenticated, router])

  if (state.isAuthenticated) return null

  return (
    <div className="home-editorial pb-16">
      <section className="home-hero" aria-labelledby="home-title">
        <div className="container home-hero-grid">
          <div className="home-hero-copy motion-enter-left">
            <div className="home-eyebrow"><MapPin aria-hidden="true" /> Nearby finds, made simple</div>
            <h1 id="home-title">Your area has more to offer.</h1>
            <p className="home-hero-lede">
              Discover products, independent stores and useful services around your campus or neighbourhood. Shop or book with the details you need, all in one place.
            </p>
            <form
              role="search"
              aria-label="Search Kamba"
              className="home-search"
              action="/search"
              method="get"
              onSubmit={(event) => {
                event.preventDefault()
                const submittedQuery = new FormData(event.currentTarget).get('q')
                const query = (typeof submittedQuery === 'string' ? submittedQuery : searchTerm).trim()
                if (query) router.push('/search?q=' + encodeURIComponent(query))
              }}
            >
              <label className="sr-only" htmlFor="home-search">Search products, stores and services</label>
              <Search aria-hidden="true" />
              <input
                id="home-search"
                name="q"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search products, stores and services"
              />
              <button type="submit">Search</button>
            </form>
            <div className="home-hero-actions">
              <Link href="/marketplace/products" className="home-button home-button--primary">Start exploring <ArrowRight aria-hidden="true" /></Link>
              <Link href="/vendor/onboard" className="home-button home-button--quiet">Sell on Kamba</Link>
            </div>
            <div className="home-proof-row" aria-label="Kamba marketplace benefits">
              <span><span className="home-proof-dot home-proof-dot--green" /> Local discovery</span>
              <span><span className="home-proof-dot home-proof-dot--gold" /> Pickup where supported</span>
              <span><span className="home-proof-dot home-proof-dot--ink" /> Clear order updates</span>
            </div>
          </div>

          <div className="home-hero-feature motion-enter-up">
            <div className="home-feature-orbit" aria-hidden="true" />
            <div className="home-feature-label"><Sparkles aria-hidden="true" /> Kamba discovery</div>
            <div className="home-feature-stack">
              <div className="home-feature-card home-feature-card--main">
                <span className="home-feature-kicker">SHOP YOUR AREA</span>
                <strong>Good finds are closer than you think.</strong>
                <span className="home-feature-arrow" aria-hidden="true"><ArrowRight /></span>
              </div>
              <div className="home-feature-card home-feature-card--small home-feature-card--gold">
                <span className="home-feature-kicker">PICKUP</span>
                <strong>Collect when it works for you.</strong>
              </div>
              <div className="home-feature-card home-feature-card--small home-feature-card--green">
                <span className="home-feature-kicker">SERVICES</span>
                <strong>Find people who can help.</strong>
              </div>
            </div>
            <div className="home-feature-note"><span>01</span><span>Local commerce, with a human feel.</span></div>
          </div>
        </div>
      </section>

      <section className="container home-quick-links" aria-labelledby="quick-links-title">
        <div className="home-section-heading">
          <div>
            <p className="home-kicker">Start here</p>
            <h2 id="quick-links-title">What are you looking for?</h2>
          </div>
          <p>Browse at your pace. You can explore first and sign in only when you are ready to buy or book.</p>
        </div>
        <div className="home-quick-grid">
          {quickLinks.map(({ href, label, detail, icon: Icon }, index) => (
            <Link key={href} href={href} className={`home-quick-card home-quick-card--${index + 1}`}>
              <span className="home-quick-icon"><Icon aria-hidden="true" /></span>
              <span className="home-quick-copy"><strong>{label}</strong><span>{detail}</span></span>
              <ArrowRight className="home-quick-arrow" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

      <StoreShowcase />

      <section className="container home-sell-banner" aria-labelledby="sell-title">
        <div>
          <p className="home-kicker">For student entrepreneurs</p>
          <h2 id="sell-title">Your next customer may be closer than you think.</h2>
          <p>Set up your business, list what you offer and manage orders in one practical workspace.</p>
        </div>
        <Link href="/vendor/onboard" className="home-button home-button--dark">Build your Kamba presence <ArrowRight aria-hidden="true" /></Link>
      </section>
    </div>
  )
}
