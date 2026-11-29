'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, MapPin, Package, Pause, Play, Search, Sparkles, Store, Wrench } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { StoreShowcase } from '@/components/marketplace/store-showcase'

const quickLinks = [
  { href: '/marketplace/products', label: 'Shop products', detail: 'Everyday finds from local stores', icon: Package },
  { href: '/marketplace/stores', label: 'Browse stores', detail: 'Discover businesses around your area', icon: Store },
  { href: '/marketplace/services', label: 'Find a service', detail: 'People who can help get it done', icon: Wrench },
]

const heroSlides = [
  { src: '/kamba-hero-market.jpg', alt: 'A warm market table with woven baskets, ceramics and everyday goods', kicker: 'SHOP YOUR AREA', title: 'Good finds are closer than you think.' },
  { src: '/kamba-hero-community.jpg', alt: 'A sunlit neighborhood storefront framed by plants and a bicycle', kicker: 'YOUR COMMUNITY', title: 'Meet the places that make your area feel like home.' },
  { src: '/kamba-hero-craft.jpg', alt: 'Hands arranging handmade craft goods and folded textiles on a worktable', kicker: 'MADE NEARBY', title: 'Find something made with a human touch.' },
]

export default function Home() {
  const router = useRouter()
  const { state } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [activeSlide, setActiveSlide] = useState(0)
  const [slideshowPaused, setSlideshowPaused] = useState(false)

  useEffect(() => {
    if (!state.isLoading && state.isAuthenticated) router.replace('/marketplace')
  }, [state.isLoading, state.isAuthenticated, router])

  useEffect(() => {
    if (slideshowPaused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const interval = window.setInterval(() => setActiveSlide((slide) => (slide + 1) % heroSlides.length), 5200)
    return () => window.clearInterval(interval)
  }, [slideshowPaused])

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

          <div className="home-hero-feature home-hero-slideshow motion-enter-up" role="region" aria-roledescription="carousel" aria-label="Kamba discovery stories">
            <div className="home-feature-label"><Sparkles aria-hidden="true" /> Kamba discovery</div>
            <div className="home-slideshow-stage" aria-live="polite">
              {heroSlides.map((slide, index) => (
                <div key={slide.src} className={`home-slide ${index === activeSlide ? 'is-active' : ''}`} aria-hidden={index !== activeSlide}>
                  <img src={slide.src} alt={slide.alt} />
                  <div className="home-slide-overlay" />
                  <div className="home-slide-copy">
                    <span className="home-feature-kicker">{slide.kicker}</span>
                    <strong>{slide.title}</strong>
                  </div>
                </div>
              ))}
            </div>
            <div className="home-slideshow-bottom">
              <div className="home-feature-note"><span>{String(activeSlide + 1).padStart(2, '0')}</span><span>Local commerce, with a human feel.</span></div>
              <div className="home-slideshow-controls" aria-label="Slideshow controls">
                <button type="button" aria-label="Previous slide" onClick={() => setActiveSlide((activeSlide - 1 + heroSlides.length) % heroSlides.length)}><ArrowLeft aria-hidden="true" /></button>
                <button type="button" aria-label={slideshowPaused ? 'Play slideshow' : 'Pause slideshow'} onClick={() => setSlideshowPaused((paused) => !paused)}>{slideshowPaused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}</button>
                <button type="button" aria-label="Next slide" onClick={() => setActiveSlide((activeSlide + 1) % heroSlides.length)}><ArrowRight aria-hidden="true" /></button>
              </div>
            </div>
            <div className="home-slideshow-dots" role="tablist" aria-label="Choose discovery story">
              {heroSlides.map((slide, index) => (
                <button key={slide.src} type="button" role="tab" aria-selected={index === activeSlide} aria-label={`Show story ${index + 1}`} className={index === activeSlide ? 'is-active' : ''} onClick={() => setActiveSlide(index)} />
              ))}
            </div>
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
