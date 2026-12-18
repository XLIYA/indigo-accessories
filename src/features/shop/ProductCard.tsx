import {
  ArrowUpLeft,
  Check,
  GitCompareArrows,
  Heart,
  Plus,
  ShoppingBag,
} from 'lucide-react'
import { useState, useContext } from 'react'
import { Link } from 'react-router-dom'
import { Button, Hint } from '../../components/ui/Controls'
import { CartContext } from '../cart/useCart'
import { thumbnail } from '../../lib/thumbnail'
import { formatPrice } from '../../lib/format'
import type { Product } from '../../lib/types'
interface ProductCardProps {
  product: Product
  liked: boolean
  onToggleLike: (id: string) => void
}
export function ProductCard({ product: p, liked, onToggleLike }: ProductCardProps) {
  const shop = useContext(CartContext)
  const [preview, setPreview] = useState(false)
  const [loaded, setLoaded] = useState('')
  const to = '/product/' + p.slug,
    compared = shop?.compare?.includes(p.id),
    inCart = shop?.cart.some((l) => l.id === p.id)
  const other = p.images[1]
  return (
    <article
      className="product-card piece"
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse' && other) setPreview(true)
      }}
    >
      <Link
        to={to}
        className="product-card-link"
        aria-label={p.name + '، ' + formatPrice(p.price)}
      >
        <div
          className={'product-image-wrap ' + (other && loaded === other ? 'double' : '')}
        >
          <img
            src={p.images[0]}
            srcSet={thumbnail(p.images[0])}
            alt={p.name}
            className="product-image"
            loading="lazy"
            decoding="async"
          />
          {preview && other && (
            <img
              className="alternate"
              src={other}
              decoding="async"
              alt=""
              onLoad={() => setLoaded(other)}
            />
          )}
          {!p.inStock ? (
            <span className="stock-badge">ناموجود</span>
          ) : p.featured ? (
            <span className="new-badge">ویژه</span>
          ) : null}
          <span className="see-piece">
            جزئیات <ArrowUpLeft size={16} />
          </span>
        </div>
        <div className="product-meta">
          <div>
            <p>{p.categories.map((c) => c.name).join(' · ')}</p>
            <h3>{p.name}</h3>
          </div>
          <strong>{formatPrice(p.price)}</strong>
        </div>
      </Link>
      <Button
        type="button"
        className={'like-button ' + (liked ? 'is-liked' : '')}
        aria-label={liked ? 'حذف ' + p.name + ' از پسندیده‌ها' : 'پسندیدن ' + p.name}
        aria-pressed={liked}
        onClick={() => onToggleLike(p.id)}
      >
        <Heart fill={liked ? 'currentColor' : 'none'} />
      </Button>
      {shop && (
        <>
          <Hint label={compared ? 'حذف از مقایسه' : 'مقایسه'}>
            <Button
              className="round-tool compare-piece"
              aria-label={'مقایسه ' + p.name}
              aria-pressed={compared}
              onClick={() => shop.toggleCompare(p.id)}
            >
              {compared ? <Check /> : <GitCompareArrows />}
            </Button>
          </Hint>
          {p.inStock &&
            (inCart || p.variants?.length ? (
              <Link
                className="round-tool add-piece"
                to={inCart ? '/cart' : to}
                aria-label={inCart ? 'نمایش سبد خرید' : 'انتخاب رنگ ' + p.name}
              >
                {inCart ? <ShoppingBag /> : <ArrowUpLeft />}
              </Link>
            ) : (
              <Hint label="افزودن به سبد">
                <Button
                  className="round-tool add-piece"
                  aria-label={'افزودن ' + p.name + ' به سبد'}
                  onClick={() => shop.update({ id: p.id, color: '', quantity: 1 })}
                >
                  <Plus />
                </Button>
              </Hint>
            ))}
        </>
      )}
    </article>
  )
}
