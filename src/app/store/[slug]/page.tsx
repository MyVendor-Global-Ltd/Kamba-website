import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowDownRight, ArrowRight, MapPin, MoveUpRight } from 'lucide-react'
import { getSeoBusiness, getSeoStore, getSeoStoreProducts, getSeoService } from '@/lib/seo-data'
import { KambaLogo } from '@/components/layout/kamba-logo'
import type { Product } from '@/types/commerce'

type Props = { params: Promise<{ slug: string }> }
type Business = {
  id: string; name: string; slug: string; tagline?: string | null; description?: string | null
  location?: { location_text?: string | null; service_area_text?: string | null; location_visibility?: string | null } | null
  location_visibility?: string | null; location_text?: string | null; service_area_text?: string | null
  is_verified?: boolean; follower_count?: number
  capabilities?: { products?: boolean; services?: boolean }
  store?: { slug?: string; store_name?: string; description?: string | null; category?: string; store_image_url?: string | null; store_logo_url?: string | null; store_slideshow_images?: string[] | null } | null
  services?: { slug?: string; service_title?: string; category?: string; description?: string | null; service_images?: string[] | null } | null
}
const money = (value: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(value / 100)
const safeJson = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c')

async function load(slug: string) {
  const raw = await getSeoBusiness(slug) as Business | null
  if (!raw) return null
  const [store, service] = await Promise.all([
    raw.store?.slug ? getSeoStore(raw.store.slug) : Promise.resolve(null),
    raw.services?.slug ? getSeoService(raw.services.slug) : Promise.resolve(null),
  ])
  const products = raw.store?.slug ? (await getSeoStoreProducts(raw.store.slug) as Product[]).map((product) => ({ ...product, business_slug: raw.slug })) : []
  return { business: raw, store: store as Record<string, any> | null, service: service as Record<string, any> | null, products }
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const data = await load(slug)
  if (!data) return { title: 'Business unavailable', robots: { index: false, follow: true } }
  const { business, store } = data
  const description = (business.tagline || store?.description || `Explore ${business.name} on Kamba.`).slice(0, 300)
  const image = store?.store_image_url || store?.store_slideshow_images?.[0]
  const url = `https://www.kamba.ng/store/${encodeURIComponent(slug)}`
  return { title: `${business.name} | Kamba`, description, alternates: { canonical: url }, openGraph: { type: 'website', title: business.name, description, url, siteName: 'Kamba', images: image ? [image] : [] } }
}
export default async function BusinessStorefront({ params }: Props) {
  const { slug } = await params
  const data = await load(slug)
  if (!data) notFound()
  const { business, store, service, products } = data
  const hasProducts = Boolean(business.capabilities?.products && store)
  const hasServices = Boolean(business.capabilities?.services && service)
  const name = store?.store_name || business.name
  const tagline = business.tagline || store?.description || 'Good things, made available around you.'
  const images = [...(store?.store_slideshow_images || []), ...products.flatMap((p) => p.images?.length ? p.images : p.image_url ? [p.image_url] : []), ...(service?.service_images || [])].filter((image): image is string => Boolean(image)).slice(0, 18)
  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))] as string[]
  const visibility = business.location_visibility || business.location?.location_visibility
  const visibleLocation = visibility === 'public' ? business.location?.location_text || business.location_text : business.location?.service_area_text || business.service_area_text
  const schema = { '@context': 'https://schema.org', '@type': 'OnlineStore', name, description: tagline, url: `https://www.kamba.ng/store/${slug}`, image: images.slice(0, 8), areaServed: visibleLocation || 'Nigeria' }
  return <div className="kvist-storefront">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(schema) }} />
    <div className="kvist-store-nav"><KambaLogo href="/" iconSize={30} className="kvist-store-brand" /><nav aria-label="Store sections">{hasProducts && <a href="#products">Products</a>}{hasServices && <a href="#services">Services</a>}<a href="#about">About</a></nav><div className="kvist-nav-actions"><Link href="/search">Search</Link><Link href="/cart" className="kvist-bag">Bag <span>↗</span></Link></div></div>
    <section className="kvist-hero"><div className="kvist-hero-copy"><p className="kvist-kicker">A BUSINESS ON KAMBA <span>·</span> {business.is_verified ? 'VERIFIED' : 'LOCAL BUSINESS'}</p><h1>{business.name}<br/><em>{tagline.split(/[.!?]/)[0]}.</em></h1><p className="kvist-hero-description">{tagline}</p><div className="kvist-hero-meta">{visibleLocation && <span><MapPin size={14}/>{visibleLocation}</span>}{business.follower_count ? <span>{business.follower_count.toLocaleString()} followers</span> : null}</div><div className="kvist-hero-ctas">{hasProducts && <a href="#products" className="kvist-dark-button">Explore products <ArrowDownRight size={16}/></a>}{hasServices && <a href="#services" className="kvist-light-button">Explore services <ArrowRight size={15}/></a>}</div></div><div className="kvist-hero-visual">{store?.store_logo_url && <div className="kvist-store-logo"><img src={store.store_logo_url} alt={`${name} logo`} /></div>}<div className="kvist-hero-main-image" style={{ backgroundImage: images[0] ? `url("${images[0]}")` : undefined }}/><div className="kvist-hero-float-image" style={{ backgroundImage: images[1] ? `url("${images[1]}")` : undefined }}/><div className="kvist-hero-image-caption"><span>SELECTED BY {business.name.toUpperCase()}</span><span>01 / {String(Math.max(images.length, 1)).padStart(2, '0')}</span></div></div></section>
    {images.length > 0 && <section className="kvist-marquee-section" aria-label="Selected business imagery"><div className="kvist-marquee-intro"><span>THE BUSINESS, IN FRAMES</span><span>SELECTED IMAGERY · {images.length} FRAMES</span></div>{Array.from({ length: 3 }, (_, index) => { const selected = images.slice(index * 2, index * 2 + 6); const row = selected.length ? selected : images; return <div className={`kvist-marquee-row kvist-marquee-row-${index + 1}`} key={index}><div className="kvist-marquee-track">{[...row, ...row].map((image, i) => <div className="kvist-marquee-image" style={{ backgroundImage: `url("${image}")` }} key={`${image}-${i}`}/>)}</div></div> })}</section>}
    {hasProducts && <section id="products" className="kvist-section"><div className="kvist-section-heading"><div><p className="kvist-kicker">01 / THE COLLECTION</p><h2>Find your<br/><em>next favourite.</em></h2></div><span>{products.length} {products.length === 1 ? 'piece' : 'pieces'}</span></div>{categories.length > 0 && <div className="kvist-category-cards">{categories.slice(0, 6).map((category, index) => { const sample = products.find((product) => product.category === category); const image = sample?.images?.[0] || sample?.image_url; return <a href={`#category-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} className={`kvist-category-card kvist-category-card-${index % 4}`} key={category}><div className="kvist-category-image" style={{ backgroundImage: image ? `url("${image}")` : undefined }}/><div className="kvist-category-card-meta"><span>{category}</span><span>{products.filter((product) => product.category === category).length} pieces <MoveUpRight size={13}/></span></div></a> })}</div>}{categories.length ? categories.map((category) => <div className="kvist-product-collection" id={`category-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} key={category}><div className="kvist-collection-heading"><h3>{category}</h3><span>{products.filter((p) => p.category === category).length} pieces</span></div><div className="kvist-product-grid">{products.filter((p) => p.category === category).slice(0, 8).map((product) => <ProductCard product={product} businessSlug={business.slug} key={product.id}/>)}</div></div>) : <div className="kvist-product-grid">{products.slice(0, 12).map((product) => <ProductCard product={product} businessSlug={business.slug} key={product.id}/>)}</div>}</section>}
    {hasServices && <section id="services" className="kvist-service-section"><div className="kvist-section-heading"><div><p className="kvist-kicker">02 / WHAT WE DO</p><h2>Good work.<br/><em>Done with care.</em></h2></div><span>Services</span></div><div className="kvist-service-feature"><div className="kvist-service-copy"><p className="kvist-kicker">{service?.category || 'SERVICES'}</p><h3>{service?.service_title || service?.name || business.name}</h3><p>{service?.description || 'Explore the services offered by this business and get in touch to discuss what you need.'}</p><Link href={`/marketplace/services/${service?.slug || ""}`} className="kvist-dark-button">Explore service <ArrowRight size={16}/></Link></div><div className="kvist-service-image" style={{ backgroundImage: service?.service_images?.[0] ? `url("${service.service_images[0]}")` : undefined }}/></div></section>}
    <section id="about" className="kvist-about-section"><div className="kvist-about-copy"><p className="kvist-kicker">03 / FIND US</p><h2>Come by.<br/><em>Say hello.</em></h2><p>{business.name} is part of the Kamba local business community.</p>{visibleLocation && <p className="kvist-location"><MapPin size={16}/>{visibleLocation}</p>}</div><div className="kvist-map-frame">{visibleLocation ? <iframe title={`Map showing ${business.name} area`} src={`https://www.google.com/maps?q=${encodeURIComponent(visibleLocation)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade"/> : <div className="kvist-map-placeholder"><MapPin size={25}/><span>Location details coming soon</span></div>}</div></section>
    <footer className="kvist-footer"><div className="kvist-footer-top"><div><p className="kvist-kicker">A LITTLE CLOSER TO WHAT YOU LOVE.</p><h2>Good things,<br/><em>happen close.</em></h2></div><div className="kvist-footer-links"><a href="#products">Products</a>{hasServices && <a href="#services">Services</a>}<a href="#about">Find us</a><Link href="/search">Discover Kamba</Link></div></div><Link href="/" className="kvist-footer-wordmark">KAMBA</Link><div className="kvist-footer-bottom"><span>© {new Date().getFullYear()} Kamba</span><span>{business.name.toUpperCase()} · POWERED BY KAMBA</span><span><Link href="/terms">Terms</Link> · <Link href="/privacy">Privacy</Link></span></div></footer>
  </div>
}
function ProductCard({ product, businessSlug }: { product: Product & { business_slug?: string }; businessSlug: string }) {
  const image = product.images?.[0] || product.image_url
  return <Link href={`/store/${encodeURIComponent(businessSlug)}/product/${encodeURIComponent(product.id)}`} className="kvist-product-card"><div className="kvist-product-image" style={{ backgroundImage: image ? `url("${image}")` : undefined }}>{product.stock_quantity <= 0 && <span className="kvist-out-of-stock">Out of stock</span>}<span className="kvist-product-open"><MoveUpRight size={15}/></span></div><div className="kvist-product-card-meta"><span>{product.category || 'KAMBA FIND'}</span><span>{money(product.price)}</span></div><h4>{product.name}</h4><p>{product.description?.slice(0, 82) || 'Explore this piece and its available details.'}</p></Link>
}
