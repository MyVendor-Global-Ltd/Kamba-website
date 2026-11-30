'use client'

import Link from 'next/link'
import { ArrowUpRight, ShoppingBag } from 'lucide-react'
import { Product } from '@/types/commerce'
import { useCartContext } from '@/context/CartContext'
import { formatKobo } from '@/lib/formatting'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCartContext()
  const image = product.image_url || product.images?.[0]
  const detailHref = product.store_slug
    ? `/store/${encodeURIComponent(product.store_slug)}?product=${encodeURIComponent(product.id)}`
    : `/marketplace/products/${product.id}`

  return (
    <article className="product-card-editorial group">
      <Link href={detailHref} className="product-card-editorial__media" aria-label={`View ${product.name}`}>
        {image ? <img src={image} alt={product.name} loading="lazy" /> : <div className="product-card-editorial__placeholder"><ShoppingBag aria-hidden="true" /></div>}
        <span className="product-card-editorial__badge">{product.in_stock ?? product.stock_quantity > 0 ? 'In stock' : 'Check availability'}</span>
        <span className="product-card-editorial__arrow" aria-hidden="true"><ArrowUpRight /></span>
      </Link>
      <div className="product-card-editorial__body">
        <div className="product-card-editorial__meta">
          <p>{product.store_name || 'Kamba store'}</p>
          <strong>{formatKobo(product.price)}</strong>
        </div>
        <Link href={detailHref} className="product-card-editorial__title">{product.name}</Link>
        {product.description && <p className="product-card-editorial__description">{product.description}</p>}
        <button
          type="button"
          className="product-card-editorial__add"
          onClick={() => addItem({
            product_id: product.id,
            quantity: 1,
            name: product.name,
            price_kobo: product.price,
            store_id: product.store_id || '',
            image_url: image,
          })}
        >
          Add to cart
          <span aria-hidden="true">+</span>
        </button>
      </div>
    </article>
  )
}
