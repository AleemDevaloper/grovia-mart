import { Heart, Minus, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Product } from '../types'
import { discountPercent, money } from '../lib/format'
import { notify } from '../lib/toast'
import { useStore } from '../store'
import { useWishlist } from '../hooks/useWishlist'
import { handleImageFallback } from '../utils/imageFallback'
import { StarRating } from './StarRating'

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const addToCart = useStore((state) => state.addToCart)
  const updateQuantity = useStore((state) => state.updateQuantity)
  const inCart = useStore((state) => state.cart.find((item) => item.id === product.id)?.quantity ?? 0)
  const wishlist = useWishlist()
  const saved = wishlist.isSaved(product.id)
  const discount = discountPercent(product.price, product.comparePrice)
  const soldOut = !product.inStock || product.stockQuantity <= 0

  const add = () => {
    addToCart(product)
    notify(`${product.name} added to your basket`)
  }
  const lowStock = !soldOut
    && Number.isFinite(product.lowStockThreshold)
    && (product.lowStockThreshold ?? 0) > 0
    && product.stockQuantity <= (product.lowStockThreshold ?? 0)

  return (
    <article className={`product-card ${soldOut ? 'is-soldout' : ''}`}>
      <div className="product-card__media" style={{ background: product.accent ?? undefined }}>
        <Link to={`/product/${product.slug}`} aria-label={`View ${product.name}`}>
          <img
            src={product.image}
            alt={product.name}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            onError={handleImageFallback}
          />
        </Link>
        <div className="product-card__badges">
          {product.badge && <span className={`badge ${soldOut ? 'badge--glass' : 'badge--lime'}`}>{product.badge}</span>}
          {!product.badge && discount && <span className="badge badge--lime">{discount}% OFF</span>}
          {product.isOrganic && <span className="badge badge--glass">Organic</span>}
        </div>
        <button
          type="button"
          className={`product-card__favorite ${saved ? 'is-saved' : ''}`}
          onClick={() => void wishlist.toggle(product.id)}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={saved}
        >
          <Heart size={15} fill={saved ? 'currentColor' : 'none'} />
        </button>
        {soldOut && <span className="product-card__soldout">Out of stock</span>}
      </div>
      <div className="product-card__body">
        <span className="product-card__cat">{product.category.name}</span>
        <Link to={`/product/${product.slug}`} className="product-card__title">
          {product.name}
        </Link>
        <span className="product-card__unit">{product.unit}</span>
        {lowStock && <span className="product-card__stock-note" role="status">Only {product.stockQuantity} left</span>}
        {product.reviewCount > 0 ? (
          <span className="product-card__rating">
            <StarRating value={product.rating} size={10} />
            <b>{product.rating.toFixed(1)}</b>
            <span>({product.reviewCount})</span>
          </span>
        ) : <span className="product-card__rating product-card__rating--empty">No customer reviews</span>}
        <div className="product-card__foot">
          <span className="price">
            <span className="price__current">{money(product.price)}</span>
            {product.comparePrice && <s className="price__compare">{money(product.comparePrice)}</s>}
          </span>
          {inCart > 0 ? (
            <div className="product-card__quantity" aria-label={`${product.name} quantity controls`}>
              <button type="button" onClick={() => updateQuantity(product.id, inCart - 1)} aria-label={`Decrease ${product.name} quantity`}><Minus size={14} /></button>
              <span aria-live="polite" aria-label={`${inCart} in basket`}>{inCart}</span>
              <button type="button" onClick={() => updateQuantity(product.id, inCart + 1)} disabled={inCart >= product.stockQuantity} aria-label={`Increase ${product.name} quantity`}><Plus size={14} /></button>
            </div>
          ) : (
            <button type="button" className="product-card__add" onClick={add} disabled={soldOut} aria-label={`Add ${product.name} to basket`}>
              <Plus size={14} /><span>Add</span>
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
