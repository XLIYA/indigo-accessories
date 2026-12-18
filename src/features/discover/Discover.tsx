import * as LayoutUI from '../../components/ui/layout'
import { PriceRange } from '../../components/PriceRange'
import { usePriceRange } from '../../hooks/usePriceRange'
import { CustomSelect } from '../../components/CustomSelect'
import { Card } from '../../components/ui/card'
import { Empty } from '../../components/ui/empty'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '../../components/ui/Controls'
import { useStore } from '../../context/useStore'
import { useCart } from '../cart/useCart'

import { formatPrice, formatNumber } from '../../lib/format'
import { ProductCard } from '../shop/ProductCard'
import { thumbnail } from '../../lib/thumbnail'
import { X, RotateCcw } from 'lucide-react'
import type { Product } from '../../lib/types'

function Picks({ items }: { items: Product[] }) {
  const { likedProductIds, toggleLike } = useStore()
  return (
    <LayoutUI.Box className="product-grid">
      {items.map((p) => (
        <ProductCard
          key={p.id}
          product={p}
          liked={likedProductIds.includes(p.id)}
          onToggleLike={toggleLike}
        />
      ))}
    </LayoutUI.Box>
  )
}
function Compare() {
  const { compare, toggleCompare } = useCart(),
    { products } = useStore()
  const selected = compare
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => !!p)
  const rows = [...new Set(selected.flatMap((p) => p.specs.map((s) => s.key)))]
  return (
    <>
      <LayoutUI.Heading as="h1">مقایسهٔ انتخاب‌ها</LayoutUI.Heading>
      {selected.length > 0 ? (
        <LayoutUI.Box className="compare-list">
          {selected.map((p) => (
            <Card as="article" key={p.id} className="paper">
              <Button
                aria-label={'حذف ' + p.name}
                onClick={() => toggleCompare(p.id)}
                className="round-tool"
              >
                <X />
              </Button>
              <Link to={'/product/' + p.slug}>
                <LayoutUI.Image src={thumbnail(p.images[0]) || p.images[0]} alt={p.name} />
                <LayoutUI.Heading as="h3">{p.name}</LayoutUI.Heading>
              </Link>
              <LayoutUI.Inline as="b">{formatPrice(p.price)}</LayoutUI.Inline>
              <LayoutUI.Paragraph>
                {p.inStock ? formatNumber(p.stockQuantity) + ' عدد موجود' : 'ناموجود'}
              </LayoutUI.Paragraph>
              {rows.map((k) => (
                <LayoutUI.Box key={k} className="spec-line">
                  <LayoutUI.Inline as="small">{k}</LayoutUI.Inline>
                  <LayoutUI.Box>
                    {p.specs.find((s) => s.key === k)?.value || '—'}
                  </LayoutUI.Box>
                </LayoutUI.Box>
              ))}
              <Link className="text-link" to={'/product/' + p.slug}>
                مشاهده محصول
              </Link>
            </Card>
          ))}
        </LayoutUI.Box>
      ) : (
        <LayoutUI.Paragraph>
          با دکمهٔ مقایسه روی کارت‌ها تا سه محصول انتخاب کن.
        </LayoutUI.Paragraph>
      )}
      <Link className="button button-dark" to="/shop">
        انتخاب از فروشگاه
      </Link>
    </>
  )
}
function Finder() {
  const { categories, products } = useStore()
  const [filters, setFilters] = useSearchParams()
  const range = usePriceRange(Math.max(1, ...products.map((p) => p.price)))
  const category = filters.get('category') || '',
    color = filters.get('color') || ''
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(filters)
    if (value) next.set(key, value)
    else next.delete(key)
    setFilters(next, { replace: true })
  }
  const inStock = products.filter((p) => p.inStock)
  const choices = inStock.filter(
    (p) => !category || p.categories.some((c) => c.slug === category),
  )
  const tags = (p: Product) => [...p.tags, ...(p.variants ?? []).map((v) => v.name)]
  const normalize = (text: string) => text.replaceAll('‌', ' ').trim()
  const options = new Map<string, string>()
  for (const tag of inStock.flatMap(tags)) {
    if (
      !tag.trim() ||
      /^[a-z ]+$/i.test(tag) ||
      tag === 'زنانه' ||
      categories.some((c) => c.name === tag)
    )
      continue
    options.set(normalize(tag), tag)
  }
  const colors = [...options.values()].sort((a, b) => a.localeCompare(b, 'fa'))
  const items = choices.filter(
    (p) =>
      p.price >= range.min &&
      p.price <= range.max &&
      (!color || tags(p).some((t) => normalize(t) === normalize(color))),
  )
  const active = !!category || !!color || range.active
  return (
    <>
      <LayoutUI.Region as="header" className="finder-heading">
        <LayoutUI.Heading as="h1">راهنمای خرید اکسسوری</LayoutUI.Heading>
        <Button
          type="button"
          className="text-link"
          disabled={!active}
          onClick={() => setFilters({})}
        >
          <RotateCcw size={15} /> پاک کردن فیلترها
        </Button>
      </LayoutUI.Region>
      <Card className="paper finder">
        <CustomSelect
          label="دسته‌بندی"
          value={category}
          onChange={(v) => update('category', v)}
          options={[
            { value: '', label: 'همهٔ دسته‌ها' },
            ...categories.map((c) => ({ value: c.slug, label: c.name })),
          ]}
        />
        <CustomSelect
          label="رنگ یا سبک"
          value={options.get(normalize(color)) ?? color}
          onChange={(v) => update('color', v)}
          options={[
            { value: '', label: 'همهٔ رنگ‌ها و سبک‌ها' },
            ...colors.map((c) => ({ value: c, label: c })),
          ]}
        />
        <PriceRange range={range} />
      </Card>
      <LayoutUI.Box className="finder-results" role="status">
        {formatNumber(items.length)} محصول موجود
      </LayoutUI.Box>
      {items.length ? (
        <Picks items={items} />
      ) : (
        <Empty className="empty-state">
          <LayoutUI.Heading as="h2">محصولی با این فیلترها پیدا نشد</LayoutUI.Heading>
          <Button className="button button-dark" onClick={() => setFilters({})}>
            نمایش همهٔ محصولات
          </Button>
        </Empty>
      )}
    </>
  )
}

export function Discover({ page }: { page: 'compare' | 'finder' }) {
  return (
    <LayoutUI.Region as="section" className="shell discover">
      {page === 'compare' ? <Compare /> : <Finder />}
    </LayoutUI.Region>
  )
}
