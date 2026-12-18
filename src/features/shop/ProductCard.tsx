import { Badge } from '../../components/ui/badge'
import * as LayoutUI from '../../components/ui/layout'
import { Card, CardContent } from '../../components/ui/card'
import { Skeleton } from '../../components/ui/skeleton'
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
  const [cover, setCover] = useState('')
  const [preview, setPreview] = useState(false)
  const [loaded, setLoaded] = useState('')
  const to = '/product/' + p.slug,
    compared = shop?.compare?.includes(p.id),
    inCart = shop?.cart.some((l) => l.id === p.id)
  const other = p.images[1]
  return (
    <Card
      as="article"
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
        <LayoutUI.Box
          className={'product-image-wrap ' + (other && loaded === other ? 'double' : '')}
        >
          {cover !== p.images[0] && <Skeleton aria-hidden="true" className="sk-cover" />}
          <LayoutUI.Image
            onLoad={() => setCover(p.images[0])}
            onError={() => setCover(p.images[0])}
            src={p.images[0]}
            srcSet={thumbnail(p.images[0])}
            alt={p.name}
            className="product-image"
            loading="lazy"
            decoding="async"
          />
          {preview && other && (
            <LayoutUI.Image
              className="alternate"
              src={other}
              decoding="async"
              alt=""
              onLoad={() => setLoaded(other)}
            />
          )}
          {!p.inStock ? (
            <Badge className="stock-badge">ناموجود</Badge>
          ) : p.featured ? (
            <Badge className="new-badge">ویژه</Badge>
          ) : null}
          <LayoutUI.Text className="see-piece">
            جزئیات <ArrowUpLeft size={16} />
          </LayoutUI.Text>
        </LayoutUI.Box>
        <CardContent className="product-meta">
          <LayoutUI.Box>
            <LayoutUI.Paragraph>
              {p.categories.map((c) => c.name).join(' · ')}
            </LayoutUI.Paragraph>
            <LayoutUI.Heading as="h3">{p.name}</LayoutUI.Heading>
          </LayoutUI.Box>
          <LayoutUI.Inline as="strong">{formatPrice(p.price)}</LayoutUI.Inline>
        </CardContent>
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
    </Card>
  )
}
