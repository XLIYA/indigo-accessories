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
    <section className="rail">
      <div className="section-heading">
        <h2>{title || 'تازه دیدی'}</h2>
        <div className="rail-tools">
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
        </div>
      </div>
      <div className="rail-mask" ref={ref}>
        <div className="rail-track">
          {list.map((p) => (
            <ProductCard
              product={p}
              key={p.id}
              liked={likedProductIds.includes(p.id)}
              onToggleLike={toggleLike}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
