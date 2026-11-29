'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { apiJson } from '@/lib/api'
import type { Product } from '@/types/commerce'
import { isMockMode } from '@/lib/mock-api'
import { Button } from '@/components/ui/button'
import { formatKobo } from '@/lib/formatting'
import { ProductCardSkeleton } from '@/components/ui/skeleton'
import { ProductFilters } from '@/components/marketplace/product-filters'
import { useProductSearch } from '@/hooks/useProductSearch'
import { ArrowUpRight, Search, Filter, Package } from 'lucide-react'

export default function ProductsPage() {
  const {
    products,
    loading,
    error,
    filters,
    setFilters,
    clearFilters,
    hasActiveFilters,
    pagination,
    loadMore,
    hasMore,
    refresh,
  } = useProductSearch({ pageSize: 12 })

  const [categories, setCategories] = useState<string[]>([])
  const [storefrontByStoreKey, setStorefrontByStoreKey] = useState<Map<string, string>>(new Map())

  const productHref = (product: Product) => {
    const item = product as Product & { store_id?: string; store_slug?: string; business_slug?: string }
    const businessSlug = item.business_slug || storefrontByStoreKey.get(item.store_id || '') || storefrontByStoreKey.get(item.store_slug || '')
    return businessSlug ? `/store/${encodeURIComponent(businessSlug)}?product=${encodeURIComponent(product.id)}` : `/marketplace/products/${encodeURIComponent(product.id)}`
  }

  // Fetch categories on mount
  useEffect(() => {
    apiJson<{ stores: Array<{ id: string; slug: string; business_profiles?: { business_slug?: string | null } | null }> }>('/vendors/stores')
      .then((data) => {
        const map = new Map<string, string>()
        for (const store of data.stores || []) {
          const businessSlug = store.business_profiles?.business_slug
          if (!businessSlug) continue
          if (store.id) map.set(store.id, businessSlug)
          if (store.slug) map.set(store.slug, businessSlug)
        }
        setStorefrontByStoreKey(map)
      })
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    apiJson<{ categories: Array<string | { category?: string }> }>('/marketplace/categories')
      .then((data) => setCategories(data.categories.map((item) => typeof item === 'string' ? item : item.category || '').filter(Boolean)))
      .catch(() => setCategories(['Electronics', 'Fashion', 'Home & Living', 'Books & Stationery']))
  }, [])

  // Load more on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop >=
        document.documentElement.offsetHeight - 1000
      ) {
        loadMore()
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [loadMore])

  if (loading && products.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8 lg:py-12 space-y-8 animate-fade-in">
        <div className="flex items-center justify-between">
          <div className="space-y-4">
            <div className="h-10 w-1/3 bg-ink-raised/50 rounded-lg animate-pulse" />
            <div className="h-6 w-1/2 bg-ink-raised/50 rounded-lg animate-pulse" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(9)].map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <main className="product-directory">
      <div className="container mx-auto">
        <header className="product-directory-hero">
          <div>
            <p className="editorial-eyebrow">THE KAMBA EDIT / PRODUCTS</p>
            <h1>Good things,<br /><em>well found.</em></h1>
            <p>Everyday objects, independent makers and useful finds from stores around your area.</p>
          </div>
          <div className="product-directory-hero-note"><Package size={25} /><span>LOCAL FINDS</span><strong>{pagination.total.toLocaleString()} products to explore</strong></div>
        </header>

        <div className="product-directory-controls">
          <label className="product-directory-search"><Search size={17} /><input type="search" placeholder="Search products, brands or categories" value={filters.query} onChange={(e) => setFilters({ query: e.target.value })} /></label>
          <Button variant="outline" onClick={() => refresh()} disabled={loading}><Package className="w-4 h-4" /> Refresh</Button>
        </div>

      {!isMockMode && filters.location.trim() && (
        <p role="status" className="rounded-lg border border-gold-dim bg-gold-soft px-4 py-3 text-sm text-text-primary">
          City-name filtering is available in prototype mode. The live product API supports nearby search using coordinates; browser location integration is a separate step.
        </p>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm animate-slide-up">
          {error}
        </div>
      )}

      <div className="product-directory-layout">
        {/* Filters Sidebar */}
        <ProductFilters
          filters={filters}
          onFiltersChange={setFilters}
          categories={categories}
          mode='products'
          showSearch={false}
          onClearAll={clearFilters}
          hasActiveFilters={hasActiveFilters}
          supportsNearest
        />

        {/* Products Grid */}
        <div className="min-w-0 flex-1">
          <div className="product-directory-results-head">
            <div><p className="editorial-eyebrow">BROWSE THE COLLECTION</p><h2>{filters.query ? 'Matching products.' : 'The everyday edit.'}</h2><p>{pagination.total} product{pagination.total !== 1 ? 's' : ''} found</p></div>
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <Filter className="w-3.5 h-3.5 mr-1.5" />
                Clear filters
              </Button>
            )}
          </div>

          <div className="product-directory-grid marketplace-grid" style={{ animationDelay: '100ms' }}>
            {products.map((product) => (
              <article data-scroll-reveal key={product.id} className="product-directory-card">
                <Link href={productHref(product)} className="product-directory-image">
                  {product.image_url ? <img src={product.image_url} alt={product.name} loading="lazy" /> : <div className="product-directory-image-fallback"><Package size={38} /></div>}
                  <span className="product-directory-category">{product.category || 'LOCAL FIND'}</span>
                  {!product.in_stock && <span className="product-directory-stock">OUT OF STOCK</span>}
                </Link>
                <div className="product-directory-card-meta">
                  <div className="product-directory-card-heading"><div><p>{product.store_name || 'Kamba marketplace'}</p><Link href={productHref(product)}><h3>{product.name}</h3></Link></div><ArrowUpRight size={18} /></div>
                  {product.description && <p className="product-directory-description">{product.description}</p>}
                  <div className="product-directory-card-footer"><strong>{formatKobo(product.price)}</strong><Link href={productHref(product)}>View find <ArrowUpRight size={13} /></Link></div>
                </div>
              </article>
            ))}
            {products.length === 0 && (
              <div className="col-span-full text-center py-16">
                <div className="w-16 h-16 rounded-full bg-ink-raised/50 flex items-center justify-center mx-auto mb-4 text-text-tertiary">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2">No products found</h3>
                <p className="text-text-tertiary">Try adjusting your filters or search terms.</p>
              </div>
            )}
          </div>

          {/* Load More / Pagination */}
          {hasMore && (
            <div className="mt-8 text-center">
              <Button variant="outline" size="lg" onClick={loadMore} disabled={loading} className="w-full sm:w-auto">
                {loading ? 'Loading...' : `Load more (${products.length} of ${pagination.total})`}
              </Button>
            </div>
          )}

          {!hasMore && products.length > 0 && pagination.totalPages > 1 && (
            <div className="mt-8 text-center text-sm text-text-tertiary">
              Showing all {pagination.total} products
            </div>
          )}
        </div>
      </div>
      </div>
    </main>
  )
}
