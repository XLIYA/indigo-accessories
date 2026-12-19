import { Badge } from '../../components/ui/badge'
import * as LayoutUI from '../../components/ui/layout'
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from '../../components/ui/collapsible'
import { Button } from '../../components/ui/Controls'
import { useDispatch } from 'react-redux'
import { basket } from '../../store/shopping'
import { useCart } from '../cart/useCart'
import { available, same } from '../cart/orders'
import { Link as CartLink } from 'react-router-dom'
import { useState } from 'react'
import { ChevronLeft, Heart, PackageCheck, ShieldCheck } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BrandSparkle } from '../../components/ui/BrandSparkle'
import { useStore } from '../../context/useStore'
import { formatNumber, formatPrice } from '../../lib/format'
import { ReviewForm } from '../reviews/ReviewForm'
import { ReviewList } from '../reviews/ReviewList'
import { ProductCard } from '../shop/ProductCard'
import { ProductGallery } from './ProductGallery'

export function ProductPage() {
  const { cart, update, compare, toggleCompare } = useCart()
  const [shade, setShade] = useState('')
  const { slug } = useParams()
  const { products, reviews, likedProductIds, toggleLike, incrementView } = useStore()
  const dispatch = useDispatch()
  const viewed = useRef(false)
  const product = products.find((item) => item.slug === slug)

  useEffect(() => {
    if (product && !viewed.current) {
      viewed.current = true
      dispatch(basket.viewed(product.id))
      incrementView(product.id)
    }
  }, [dispatch, incrementView, product])

  if (!product) {
    return (
      <LayoutUI.Box className="not-found shell">
        <BrandSparkle size={88} color="pink" />
        <LayoutUI.Heading as="h1">این محصول پیدا نشد</LayoutUI.Heading>
        <Link to="/shop" className="button button-dark">
          بازگشت به فروشگاه
        </Link>
      </LayoutUI.Box>
    )
  }

  const color = shade || product.variants?.find((v) => v.quantity > 0)?.name || ''
  const stock = available(product, color)
  const line = { id: product.id, color, quantity: 1 }
  const quantity = cart.find((l) => same(l, line))?.quantity ?? 0
  const liked = likedProductIds.includes(product.id)
  const productReviews = reviews.filter(
    (review) => review.type === 'product' && review.productId === product.id,
  )
  const related = products
    .filter(
      (item) =>
        item.id !== product.id &&
        item.categories.some((category) =>
          product.categories.some((target) => target.id === category.id),
        ),
    )
    .slice(0, 3)

  return (
    <LayoutUI.Box className="product-page shell">
      <LayoutUI.Navigation className="breadcrumbs" aria-label="مسیر صفحه">
        <Link to="/">خانه</Link>
        <ChevronLeft />
        <Link to="/shop">فروشگاه</Link>
        <ChevronLeft />
        <LayoutUI.Text>{product.name}</LayoutUI.Text>
      </LayoutUI.Navigation>

      <LayoutUI.Box className="product-detail-grid">
        <ProductGallery images={product.images} name={product.name} />
        <LayoutUI.Region as="section" className="product-info">
          <Badge className="eyebrow">{product.inStock ? 'موجود' : 'ناموجود'}</Badge>
          <LayoutUI.Heading as="h1">{product.name}</LayoutUI.Heading>
          <LayoutUI.Box className="product-rating">
            <BrandSparkle size={22} color="pink" />
            <LayoutUI.Inline as="strong">
              {product.reviewCount
                ? product.averageRating.toLocaleString('fa-IR', {
                    maximumFractionDigits: 1,
                  })
                : '—'}
            </LayoutUI.Inline>
            <LayoutUI.Anchor href="#product-reviews">
              {productReviews.length.toLocaleString('fa-IR')} نظر
            </LayoutUI.Anchor>
            <LayoutUI.Text>{formatNumber(product.viewCount)} بازدید</LayoutUI.Text>
          </LayoutUI.Box>
          <LayoutUI.Paragraph className="product-price">
            {formatPrice(product.price)}
          </LayoutUI.Paragraph>

          <LayoutUI.Box
            className={`inventory-status ${product.inStock ? 'in-stock' : 'out-stock'}`}
          >
            <LayoutUI.Text />
            {stock > 0 ? `${stock.toLocaleString('fa-IR')} عدد موجود` : 'فعلاً ناموجود'}
          </LayoutUI.Box>
          <LayoutUI.Box className="swatches">
            {product.variants?.map((v) => (
              <Button
                key={v.name}
                disabled={!v.quantity}
                aria-pressed={color === v.name}
                onClick={() => setShade(v.name)}
              >
                <LayoutUI.ColorSwatch color={v.hex} />
                {v.name}
              </Button>
            ))}
          </LayoutUI.Box>
          {quantity > 0 ? (
            <CartLink className="button button-dark buy" to="/cart">
              مشاهده سبد خرید · {formatNumber(quantity)} عدد
            </CartLink>
          ) : (
            <Button
              className="button button-dark buy"
              disabled={!stock}
              onClick={() => update(line)}
            >
              {stock ? 'افزودن به سبد خرید' : 'ناموجود'}
            </Button>
          )}
          <Button
            type="button"
            className={`button wishlist-cta ${liked ? 'is-liked' : ''}`}
            onClick={() => toggleLike(product.id)}
          >
            <Heart fill={liked ? 'currentColor' : 'none'} />
            {liked ? 'در پسندیده‌های توست' : 'افزودن به پسندیده‌ها'}
          </Button>

          <LayoutUI.Box className="piece-links">
            <Button className="text-link" onClick={() => toggleCompare(product.id)}>
              {compare.includes(product.id) ? 'حذف از مقایسه' : 'افزودن به مقایسه'}
            </Button>
            {compare.length > 0 && <Link to="/compare">دیدن مقایسه</Link>}
          </LayoutUI.Box>
          <LayoutUI.Box className="product-assurances">
            <LayoutUI.Text>
              <PackageCheck /> بسته‌بندی آماده هدیه
            </LayoutUI.Text>
            <LayoutUI.Text>
              <ShieldCheck /> بررسی کیفیت پیش از ارسال
            </LayoutUI.Text>
          </LayoutUI.Box>

          <Collapsible defaultOpen>
            <CollapsibleTrigger>درباره این محصول</CollapsibleTrigger>
            <CollapsibleContent>
              <LayoutUI.Paragraph>{product.description}</LayoutUI.Paragraph>
            </CollapsibleContent>
          </Collapsible>
          <Collapsible>
            <CollapsibleTrigger>نحوه استفاده و نگهداری</CollapsibleTrigger>
            <CollapsibleContent>
              <LayoutUI.Paragraph>{product.usageText}</LayoutUI.Paragraph>
            </CollapsibleContent>
          </Collapsible>
          <Collapsible>
            <CollapsibleTrigger>مشخصات</CollapsibleTrigger>
            <CollapsibleContent>
              <LayoutUI.Region as="dl" className="spec-list">
                {product.specs.map((spec) => (
                  <LayoutUI.Box key={spec.key + spec.value}>
                    <LayoutUI.Region as="dt">{spec.key}</LayoutUI.Region>
                    <LayoutUI.Region as="dd">{spec.value}</LayoutUI.Region>
                  </LayoutUI.Box>
                ))}
              </LayoutUI.Region>
            </CollapsibleContent>
          </Collapsible>
        </LayoutUI.Region>
      </LayoutUI.Box>

      <LayoutUI.Region
        as="section"
        className="product-reviews-section"
        id="product-reviews"
      >
        <LayoutUI.Box className="section-heading">
          <LayoutUI.Box>
            <Badge className="eyebrow latin">YOUR SAY</Badge>
            <LayoutUI.Heading as="h2">نظرها درباره {product.name}</LayoutUI.Heading>
          </LayoutUI.Box>
        </LayoutUI.Box>
        <LayoutUI.Box className="reviews-layout">
          <ReviewList reviews={productReviews} />
          <ReviewForm type="product" productId={product.id} />
        </LayoutUI.Box>
      </LayoutUI.Region>

      {related.length > 0 && (
        <LayoutUI.Region as="section" className="related-section">
          <LayoutUI.Box className="section-heading">
            <LayoutUI.Box>
              <Badge className="eyebrow latin">YOU MAY ALSO LIKE</Badge>
              <LayoutUI.Heading as="h2">این‌ها هم به حالت می‌آیند</LayoutUI.Heading>
            </LayoutUI.Box>
          </LayoutUI.Box>
          <LayoutUI.Box className="product-grid">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                liked={likedProductIds.includes(item.id)}
                onToggleLike={toggleLike}
              />
            ))}
          </LayoutUI.Box>
        </LayoutUI.Region>
      )}
    </LayoutUI.Box>
  )
}
