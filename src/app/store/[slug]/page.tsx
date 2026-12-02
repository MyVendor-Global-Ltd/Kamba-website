import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ArrowDownRight, ArrowRight, MapPin, MoveUpRight } from 'lucide-react'
import { getSeoBusiness, getSeoStore, getSeoStoreProducts, getSeoService, getSeoProduct } from '@/lib/seo-data'
import { StorefrontSlideshow } from '@/components/storefront/storefront-slideshow'
import type { Product } from '@/types/commerce'
import ProductDetailClientPage from '@/app/marketplace/products/[id]/client-page'

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ product?: string }> }
type Business = {
  id: string; name: string; slug: string; tagline?: string | null; description?: string | null
  location?: { location_text?: string | null; service_area_text?: string | null; location_visibility?: string | null } | null
  location_visibility?: string | null; location_text?: string | null; service_area_text?: string | null
  is_verified?: boolean; follower_count?: number
  capabilities?: { products?: boolean; services?: boolean }
  store?: { slug?: string; store_name?: string; description?: string | null; category?: string; store_image_url?: string | null; store_logo_url?: string | null; store_slideshow_images?: string[] | null; store_logo_in_slideshow?: boolean; follower_count?: number } | null
  services?: { slug?: string; service_title?: string; category?: string; description?: string | null; service_images?: string[] | null } | null
}
type StoreData = {
  slug?: string; store_name?: string; description?: string | null; category?: string
  store_image_url?: string | null; store_logo_url?: string | null; store_slideshow_images?: string[] | null
  store_logo_in_slideshow?: boolean; follower_count?: number
}
type ServiceData = {
  slug?: string; service_title?: string; name?: string; category?: string
  description?: string | null; service_images?: string[] | null
}
const money = (value: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(value / 100)
const safeJson = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c')

function normalizeProduct(value: unknown): Product | null {
  if (!value || typeof value !== 'object') return null
  const raw = value as Record<string, unknown>
  if (typeof raw.id !== 'string' || typeof raw.name !== 'string') return null
  const images = Array.isArray(raw.images) ? raw.images.filter((image): image is string => typeof image === 'string' && image.length > 0) : []
  const videos = Array.isArray(raw.videos) ? raw.videos.filter((video): video is string => typeof video === 'string' && video.length > 0) : []
  return {
    ...raw,
    id: raw.id,
    name: raw.name,
    description: typeof raw.description === 'string' ? raw.description : undefined,
    price: Number(raw.price) || 0,
    stock_quantity: Math.max(0, Number(raw.stock_quantity) || 0),
    image_url: typeof raw.image_url === 'string' ? raw.image_url : images[0],
    images,
    videos,
    store_id: typeof raw.store_id === 'string' ? raw.store_id : '',
    store_name: typeof raw.store_name === 'string' ? raw.store_name : undefined,
    store_slug: typeof raw.store_slug === 'string' ? raw.store_slug : undefined,
    is_active: raw.is_active !== false,
    in_stock: typeof raw.in_stock === 'boolean' ? raw.in_stock : Number(raw.stock_quantity) > 0,
    created_at: typeof raw.created_at === 'string' ? raw.created_at : '',
    updated_at: typeof raw.updated_at === 'string' ? raw.updated_at : '',
  } as Product
}

async function load(slug: string) {
  let raw = await getSeoBusiness(slug) as Business | null
  // Older marketplace links use the store slug. Resolve those links to the
  // canonical business profile instead of returning a dead storefront page.
  if (!raw) {
    const legacyStore = await getSeoStore(slug) as { business_profiles?: { business_slug?: string | null } | null } | null
    const businessSlug = legacyStore?.business_profiles?.business_slug
    if (businessSlug) raw = await getSeoBusiness(businessSlug) as Business | null
  }
  if (!raw) return null
  const [store, service] = await Promise.all([
    raw.store?.slug ? getSeoStore(raw.store.slug) : Promise.resolve(null),
    raw.services?.slug ? getSeoService(raw.services.slug) : Promise.resolve(null),
  ])
  const products = raw.store?.slug ? (await getSeoStoreProducts(raw.store.slug) as Product[]).map((product) => ({ ...product, business_slug: raw.slug })) : []
  return { business: raw, store: store as StoreData | null, service: service as ServiceData | null, products }
}
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ slug }, query] = await Promise.all([params, searchParams])
  const selectedProduct = query.product?.trim() || ''
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(selectedProduct)) {
    const value = await getSeoProduct(selectedProduct) as (Product & { store_name?: string | null }) | null
    if (value) {
      const title = `${value.name} | Kamba`
      const description = value.description?.trim() || `Explore ${value.name} from ${value.store_name || 'a local business'} on Kamba.`
      const url = `https://www.kamba.ng/store/${encodeURIComponent(slug)}?product=${encodeURIComponent(value.id)}`
      const images = value.images?.length ? value.images : value.image_url ? [value.image_url] : []
      return { title, description, alternates: { canonical: url }, openGraph: { type: 'website', title, description, url, siteName: 'Kamba', images }, twitter: { card: 'summary_large_image', title, description, images } }
    }
  }
  const data = await load(slug)
  if (!data) return { title: 'Business unavailable', robots: { index: false, follow: true } }
  const { business, store } = data
  const description = (business.tagline || store?.description || `Explore ${business.name} on Kamba.`).slice(0, 300)
  const image = store?.store_image_url || store?.store_slideshow_images?.[0]
  const url = `https://www.kamba.ng/store/${encodeURIComponent(business.slug || slug)}`
  return { title: `${business.name} | Kamba`, description, alternates: { canonical: url }, openGraph: { type: 'website', title: business.name, description, url, siteName: 'Kamba', images: image ? [image] : [] } }
}
export default async function BusinessStorefront({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams])
  const selectedProduct = query.product?.trim() || ''
  const isProductId = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(selectedProduct)

  // Product deep links must not depend on the storefront lookup succeeding.
  // A stale/legacy store slug (or a temporary business-profile lookup failure)
  // should never prevent a valid public product ID from rendering.
  if (isProductId) {
    const product = normalizeProduct(await getSeoProduct(selectedProduct))
    return <ProductDetailClientPage initialProduct={product} productId={selectedProduct} storefrontSlug={slug} />
  }

  const data = await load(slug)
  if (!data) notFound()
  const { business, store, service, products } = data
  if (business.slug && business.slug !== slug) {
    const suffix = query.product ? `?product=${encodeURIComponent(query.product)}` : ''
    redirect(`/store/${encodeURIComponent(business.slug)}${suffix}`)
  }
  const queryTerms = selectedProduct.toLowerCase().split(/\s+/).filter(Boolean)
  const catalogueProducts = selectedProduct ? products.filter((product) => {
    const searchable = (product.name + ' ' + (product.description || '') + ' ' + (product.category || '')).toLowerCase()
    return searchable.includes(selectedProduct.toLowerCase()) || queryTerms.every((term) => searchable.includes(term))
  }) : products
  const featuredProduct = catalogueProducts[0]
  const otherMatchingProducts = catalogueProducts.slice(1)
  const hasProducts = Boolean(business.capabilities?.products && store)
  const hasServices = Boolean(business.capabilities?.services && service)
  const name = store?.store_name || business.name
  const tagline = business.tagline || 'A local business on Kamba.'
  const description = business.description || store?.description || tagline
  const slideshowImages = [...new Set([store?.store_image_url, ...(store?.store_slideshow_images || [])].filter((image): image is string => Boolean(image)))]
  const images = [...slideshowImages, ...products.flatMap((p) => p.images?.length ? p.images : p.image_url ? [p.image_url] : []), ...(service?.service_images || [])].filter((image): image is string => Boolean(image)).slice(0, 18)
  const totalViews = products.reduce((total, product) => total + Math.max(0, Number(product.view_count) || 0), 0)
  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))] as string[]
  const visibility = business.location_visibility || business.location?.location_visibility
  const visibleLocation = visibility === 'public' ? business.location?.location_text || business.location_text : business.location?.service_area_text || business.service_area_text
  const schema = { '@context': 'https://schema.org', '@type': 'OnlineStore', name, description: tagline, url: `https://www.kamba.ng/store/${slug}`, image: images.slice(0, 8), areaServed: visibleLocation || 'Nigeria' }
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(schema) }} />
    <div className="kvist-mobile-storefront">
    <section className="kvist-mobile-cover" aria-label={name + " store cover"}>
      <StorefrontSlideshow images={slideshowImages} storeName={name} logoUrl={store?.store_logo_url || undefined} includeLogoSlide={store?.store_logo_in_slideshow === true} />
      <div className="kvist-mobile-cover-shade" />
      <span className="kvist-mobile-cover-tag">{business.is_verified ? "✓ Kamba verified" : "Local business on Kamba"}</span>
    </section>
    <section className="kvist-mobile-profile">
      <div className="kvist-mobile-identity">
        <div className="kvist-mobile-avatar">{store?.store_logo_url ? <img src={store.store_logo_url} alt={name + " logo"} /> : <span>{name.split(/\s+/).slice(0,2).map((part: string) => part[0]).join("").toUpperCase()}</span>}</div>
        <div><p className="kvist-kicker">WELCOME TO THE STORE</p><h1>{name}</h1><p>{business.tagline || store?.description || "Discover what this local business has to offer."}</p></div>
      </div>
      {visibleLocation && <p className="kvist-mobile-location"><MapPin size={14}/>{visibleLocation}</p>}
      <div className="kvist-mobile-actions">{hasProducts && <a href="#mobile-products" className="kvist-dark-button">Shop products <ArrowDownRight size={15}/></a>}{hasServices && <a href="#mobile-services" className="kvist-light-button">View services <ArrowRight size={15}/></a>}</div>
      <div className="kvist-mobile-stats">
        {(store?.follower_count ?? business.follower_count ?? 0) > 0 && <div><strong>{(store?.follower_count ?? business.follower_count ?? 0).toLocaleString()}</strong><span>Followers</span></div>}
        <div><strong>{products.length.toLocaleString()}</strong><span>Products</span></div>
        {totalViews > 0 && <div><strong>{totalViews.toLocaleString()}</strong><span>Product views</span></div>}
        {categories.length > 0 && <div><strong>{categories.length.toLocaleString()}</strong><span>Collections</span></div>}
      </div>
      <div className="kvist-mobile-about"><p className="kvist-kicker">ABOUT THE BUSINESS</p><p>{description}</p></div>
    </section>
    {hasProducts && <section id="mobile-products" className="kvist-mobile-section">
      <div className="kvist-mobile-section-heading"><div><p className="kvist-kicker">SHOP THE STORE</p><h2>Find your next<br/><em>favourite.</em></h2></div><span>{products.length} {products.length === 1 ? "product" : "products"}</span></div>
      {categories.length > 0 && <nav className="kvist-mobile-categories" aria-label="Product categories">{categories.map((category) => <a key={category} href={"#mobile-category-" + category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}>{category}</a>)}</nav>}
      {selectedProduct && <div className="kvist-search-filter"><span>Showing matches for <strong>{selectedProduct}</strong></span><Link href={"/store/" + encodeURIComponent(business.slug)} className="kvist-clear-filter">Clear</Link></div>}
      {selectedProduct ? (featuredProduct ? <div className="kvist-mobile-product-grid">{catalogueProducts.map((product) => <ProductCard product={product} businessSlug={business.slug} key={product.id}/>)}</div> : <div className="kvist-catalogue-empty"><h3>No matching products yet</h3><p>Try another search or browse the full catalogue.</p><Link href={"/store/" + encodeURIComponent(business.slug)} className="kvist-dark-button">View all products</Link></div>) : categories.length ? categories.map((category) => <div className="kvist-mobile-collection" id={"mobile-category-" + category.toLowerCase().replace(/[^a-z0-9]+/g, "-")} key={category}><div className="kvist-mobile-collection-heading"><h3>{category}</h3><span>{products.filter((p) => p.category === category).length} items</span></div><div className="kvist-mobile-product-grid">{products.filter((p) => p.category === category).slice(0, 8).map((product) => <ProductCard product={product} businessSlug={business.slug} key={product.id}/>)}</div></div>) : <div className="kvist-mobile-product-grid">{products.slice(0, 12).map((product) => <ProductCard product={product} businessSlug={business.slug} key={product.id}/>)}</div>}
    </section>}
    {hasServices && <section id="mobile-services" className="kvist-mobile-service"><div className="kvist-mobile-section-heading"><div><p className="kvist-kicker">NEED A SERVICE?</p><h2>Good work.<br/><em>Done with care.</em></h2></div></div><article><div className="kvist-mobile-service-image" style={{backgroundImage: service?.service_images?.[0] ? `url("${service.service_images[0]}")` : undefined}}/><div className="kvist-mobile-service-copy"><p className="kvist-kicker">{service?.category || "SERVICES"}</p><h3>{service?.service_title || service?.name || business.name}</h3><p>{service?.description || "Explore the services offered by this business."}</p><Link href={`/marketplace/services/${service?.slug || ""}`} className="kvist-dark-button">Request this service <ArrowRight size={15}/></Link></div></article></section>}
    <section id="mobile-about" className="kvist-mobile-map-section"><div><p className="kvist-kicker">FIND THE BUSINESS</p><h2>Know the<br/><em>area.</em></h2>{visibleLocation && <p className="kvist-mobile-location"><MapPin size={14}/>{visibleLocation}</p>}</div>{visibleLocation ? <iframe title={"Map showing " + business.name + " area"} src={`https://www.google.com/maps?q=${encodeURIComponent(visibleLocation)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade"/> : <div className="kvist-mobile-map-placeholder">Location details coming soon</div>}</section>
    </div>
    <div className="kvist-storefront kvist-desktop-storefront">
    <section className="kvist-hero"><div className="kvist-hero-copy"><p className="kvist-kicker">A BUSINESS ON KAMBA <span>·</span> {business.is_verified ? 'VERIFIED' : 'LOCAL BUSINESS'}</p><h1>{name}</h1><p className="kvist-hero-description">{description}</p><div className="kvist-hero-meta">{visibleLocation && <span><MapPin size={14}/>{visibleLocation}</span>}{business.follower_count ? <span>{business.follower_count.toLocaleString()} followers</span> : null}</div><div className="kvist-hero-ctas">{hasProducts && <a href="#products" className="kvist-dark-button">Explore products <ArrowDownRight size={16}/></a>}{hasServices && <a href="#services" className="kvist-light-button">Explore services <ArrowRight size={15}/></a>}</div></div><StorefrontSlideshow images={slideshowImages} storeName={name} logoUrl={store?.store_logo_url || undefined} includeLogoSlide={store?.store_logo_in_slideshow === true} /></section>
    <section className="kvist-business-overview" aria-label={name + " business overview"}><div className="kvist-business-stat"><strong>{(store?.follower_count ?? business.follower_count ?? 0).toLocaleString()}</strong><span>Followers</span></div><div className="kvist-business-stat"><strong>{products.length.toLocaleString()}</strong><span>Products listed</span></div><div className="kvist-business-stat"><strong>{totalViews.toLocaleString()}</strong><span>Product views</span></div><div className="kvist-business-stat"><strong>{categories.length.toLocaleString()}</strong><span>Collections</span></div><div className="kvist-business-stat"><strong>{business.is_verified ? "Verified" : "On Kamba"}</strong><span>Business status</span></div></section>
    {hasProducts && <section id="products" className="kvist-section"><div className="kvist-section-heading"><div><p className="kvist-kicker">01 / THE COLLECTION</p><h2>Find your<br/><em>next favourite.</em></h2></div><span>{selectedProduct ? `${catalogueProducts.length} matches for “${selectedProduct}”` : `${products.length} ${products.length === 1 ? 'piece' : 'pieces'}`}</span></div>{selectedProduct && <div className="kvist-search-filter"><span>Showing matches for <strong>{selectedProduct}</strong></span><Link href={`/store/${encodeURIComponent(business.slug)}`} className="kvist-clear-filter">Clear search</Link></div>}{categories.length > 0 && !selectedProduct && <nav className="kvist-category-pills" aria-label="Browse product collections">{categories.map((category) => <a href={"#category-" + category.toLowerCase().replace(/[^a-z0-9]+/g, "-")} key={category}>{category}<span>{products.filter((product) => product.category === category).length}</span></a>)}</nav>}{selectedProduct ? (featuredProduct ? <div className="kvist-catalogue-results">
        <article className="kvist-catalogue-feature">
          <div className="kvist-catalogue-copy">
            <p className="kvist-kicker">BEST MATCH / {catalogueProducts.length} RESULT{catalogueProducts.length === 1 ? '' : 'S'}</p>
            <h3>{featuredProduct.name}</h3>
            <p className="kvist-catalogue-description">{featuredProduct.description || 'Explore this product from the store.'}</p>
            <div className="kvist-catalogue-facts"><strong>{money(featuredProduct.price)}</strong><span>{featuredProduct.stock_quantity > 0 ? 'Available' : 'Out of stock'}</span></div>
            <Link href={'/store/' + encodeURIComponent(business.slug) + '?product=' + encodeURIComponent(featuredProduct.id)} className="kvist-dark-button">View product <MoveUpRight size={16}/></Link>
          </div>
          <Link href={'/store/' + encodeURIComponent(business.slug) + '?product=' + encodeURIComponent(featuredProduct.id)} className="kvist-catalogue-feature-image" aria-label={'View ' + featuredProduct.name}>
            {featuredProduct.images?.[0] || featuredProduct.image_url ? <img src={featuredProduct.images?.[0] || featuredProduct.image_url || ''} alt={featuredProduct.name}/> : <span>No product image</span>}
          </Link>
        </article>
        {otherMatchingProducts.length > 0 && <div className="kvist-catalogue-more">
          <div className="kvist-collection-heading"><h3>More matching products</h3><span>Swipe to explore</span></div>
          <div className="kvist-catalogue-strip">{otherMatchingProducts.map((product) => <ProductCard product={product} businessSlug={business.slug} key={product.id}/>)}</div>
        </div>}
      </div> : <div className="kvist-catalogue-empty"><h3>No matching products yet</h3><p>Try another search or browse the store’s full catalogue.</p><Link href={'/store/' + encodeURIComponent(business.slug)} className="kvist-dark-button">View all products <ArrowRight size={16}/></Link></div>) : categories.length ? categories.map((category) => <div className="kvist-product-collection" id={`category-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} key={category}><div className="kvist-collection-heading"><h3>{category}</h3><span>{products.filter((p) => p.category === category).length} pieces</span></div><div className="kvist-product-grid">{products.filter((p) => p.category === category).slice(0, 8).map((product) => <ProductCard product={product} businessSlug={business.slug} key={product.id}/>)}</div></div>) : <div className="kvist-product-grid">{products.slice(0, 12).map((product) => <ProductCard product={product} businessSlug={business.slug} key={product.id}/>)}</div>}</section>}
    {hasServices && <section id="services" className="kvist-service-section"><div className="kvist-section-heading"><div><p className="kvist-kicker">02 / WHAT WE DO</p><h2>Good work.<br/><em>Done with care.</em></h2></div><span>Services</span></div><div className="kvist-service-feature"><div className="kvist-service-copy"><p className="kvist-kicker">{service?.category || 'SERVICES'}</p><h3>{service?.service_title || service?.name || business.name}</h3><p>{service?.description || 'Explore the services offered by this business and get in touch to discuss what you need.'}</p><Link href={`/marketplace/services/${service?.slug || ""}`} className="kvist-dark-button">Explore service <ArrowRight size={16}/></Link></div><div className="kvist-service-image" style={{ backgroundImage: service?.service_images?.[0] ? `url("${service.service_images[0]}")` : undefined }}/></div></section>}
    <section className="kvist-you-may-like" aria-label="You may also like">
      <div><p className="kvist-kicker">KEEP DISCOVERING</p><h2>You may also<br/><em>like these.</em></h2><p>Explore other collections and local businesses with things that complement what you found here.</p></div>
      <div className="kvist-you-may-like-links">
        {(categories.length ? categories : [store?.category || 'Local finds']).slice(0, 5).map((category) => <Link key={category} href={'/store?category=' + encodeURIComponent(category)}>{category}<MoveUpRight size={15}/></Link>)}
        <Link href="/marketplace/stores">Explore all stores <MoveUpRight size={15}/></Link>
      </div>
    </section>
    <section id="about" className="kvist-about-section"><div className="kvist-about-copy"><p className="kvist-kicker">03 / FIND US</p><h2>Come by.<br/><em>Say hello.</em></h2><p>{business.name} is part of the Kamba local business community.</p>{visibleLocation && <p className="kvist-location"><MapPin size={16}/>{visibleLocation}</p>}</div><div className="kvist-map-frame">{visibleLocation ? <iframe title={`Map showing ${business.name} area`} src={`https://www.google.com/maps?q=${encodeURIComponent(visibleLocation)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade"/> : <div className="kvist-map-placeholder"><MapPin size={25}/><span>Location details coming soon</span></div>}</div></section>
    
  </div>
    </>
}
function ProductCard({ product, businessSlug }: { product: Product & { business_slug?: string }; businessSlug: string }) {
  const image = product.images?.[0] || product.image_url
  return <Link href={`/store/${encodeURIComponent(businessSlug)}?product=${encodeURIComponent(product.id)}`} className="kvist-product-card"><div className="kvist-product-image" style={{ backgroundImage: image ? `url("${image}")` : undefined }}>{product.stock_quantity <= 0 && <span className="kvist-out-of-stock">Out of stock</span>}<span className="kvist-product-open"><MoveUpRight size={15}/></span></div><div className="kvist-product-card-meta"><span>{product.category || 'KAMBA FIND'}</span><span>{money(product.price)}</span></div><h4>{product.name}</h4><p>{product.description?.slice(0, 82) || 'Explore this piece and its available details.'}</p></Link>
}
