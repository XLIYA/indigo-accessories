import * as LayoutUI from '../../components/ui/layout'
import useEmblaCarousel from 'embla-carousel-react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '../../components/ui/Controls'
import { useCart } from '../cart/useCart'
import { useStore } from '../../context/useStore'
import { ProductCard } from './ProductCard'
import type { Product } from '../../lib/types'
export function ProductRail({ items, title }: { items?: Product[]; title?: string }) {
  const { recent } = useCart(),
    { products, likedProductIds, toggleLike } = useStore()
  const list =
    items ??
    recent.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p)
  const [ref, api] = useEmblaCarousel({ direction: 'rtl', align: 'start', dragFree: true })
  if (!list.length) return null
  return (
    <LayoutUI.Region as="section" className="rail">
      <LayoutUI.Box className="section-heading">
        <LayoutUI.Heading as="h2">{title || 'تازه دیدی'}</LayoutUI.Heading>
        <LayoutUI.Box className="rail-tools">
          <Button
            className="round-tool"
            aria-label="محصول قبلی"
            onClick={() => api?.scrollPrev()}
          >
            <ChevronRight />
          </Button>
          <Button
            className="round-tool"
            aria-label="محصول بعدی"
            onClick={() => api?.scrollNext()}
          >
            <ChevronLeft />
          </Button>
        </LayoutUI.Box>
      </LayoutUI.Box>
      <LayoutUI.Box className="rail-mask" ref={ref}>
        <LayoutUI.Box className="rail-track">
          {list.map((p) => (
            <ProductCard
              product={p}
              key={p.id}
              liked={likedProductIds.includes(p.id)}
              onToggleLike={toggleLike}
            />
          ))}
        </LayoutUI.Box>
      </LayoutUI.Box>
    </LayoutUI.Region>
  )
}
