import { Link, useSearchParams } from 'react-router-dom'
import { Button, Input, Label, SelectField } from '../../components/ui/Controls'
import { useStore } from '../../context/useStore'
import { useCart } from '../cart/useCart'
import { digits } from '../cart/orders'
import { formatPrice, formatNumber } from '../../lib/format'
import { ProductCard } from '../shop/ProductCard'
import { thumbnail } from '../../lib/thumbnail'
import { X } from 'lucide-react'
import type { Product } from '../../lib/types'

function Picks({ items }: { items: Product[] }) {
  const { likedProductIds, toggleLike } = useStore()
  return (
    <div className="product-grid">
      {items.map((p) => (
        <ProductCard
          key={p.id}
          product={p}
          liked={likedProductIds.includes(p.id)}
          onToggleLike={toggleLike}
        />
      ))}
    </div>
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
      <h1>مقایسهٔ انتخاب‌ها</h1>
      {selected.length > 0 ? (
        <div className="compare-list">
          {selected.map((p) => (
            <article key={p.id} className="paper">
              <Button
                aria-label={'حذف ' + p.name}
                onClick={() => toggleCompare(p.id)}
                className="round-tool"
              >
                <X />
              </Button>
              <Link to={'/product/' + p.slug}>
                <img src={thumbnail(p.images[0]) || p.images[0]} alt={p.name} />
                <h3>{p.name}</h3>
              </Link>
              <b>{formatPrice(p.price)}</b>
              <p>{p.inStock ? formatNumber(p.stockQuantity) + ' عدد موجود' : 'ناموجود'}</p>
              {rows.map((k) => (
                <div key={k} className="spec-line">
                  <small>{k}</small>
                  <div>{p.specs.find((s) => s.key === k)?.value || '—'}</div>
                </div>
              ))}
              <Link className="text-link" to={'/product/' + p.slug}>
                مشاهده محصول
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <p>با دکمهٔ مقایسه روی کارت‌ها تا سه محصول انتخاب کن.</p>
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
  const category = filters.get('category'),
    color = filters.get('color'),
    min = Number(filters.get('min')),
    max = Number(filters.get('max'))
  const items = products.filter(
    (p) =>
      p.inStock &&
      (!category || p.categories.some((c) => c.slug === category)) &&
      (!color || p.tags.includes(color) || p.variants?.some((v) => v.name === color)) &&
      p.price >= min &&
      (!max || p.price <= max),
  )
  const colors = [
    ...new Set(
      products.flatMap((p) => [...p.tags, ...(p.variants ?? []).map((v) => v.name)]),
    ),
  ]
  return (
    <>
      <h1>انتخاب با سلیقهٔ تو</h1>
      <form
        key={filters.toString()}
        className="paper finder"
        onSubmit={(e) => {
          e.preventDefault()
          const f = new FormData(e.currentTarget)
          setFilters(
            Object.fromEntries([...f.entries()].map(([k, v]) => [k, digits(String(v))])),
          )
        }}
      >
        <Label>
          دسته‌بندی
          <SelectField name="category" defaultValue={category || ''}>
            <option value="">همه دسته‌ها</option>
            {categories.map((c) => (
              <option value={c.slug} key={c.id}>
                {c.name}
              </option>
            ))}
          </SelectField>
        </Label>
        <Label>
          رنگ یا سبک
          <SelectField name="color" defaultValue={color || ''}>
            <option value="">همه</option>
            {colors.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </SelectField>
        </Label>
        <Label>
          از قیمت (تومان)
          <Input
            name="min"
            inputMode="numeric"
            pattern="[0-9۰-۹٠-٩]+"
            defaultValue={min || ''}
          />
        </Label>
        <Label>
          تا قیمت (تومان)
          <Input
            name="max"
            inputMode="numeric"
            pattern="[0-9۰-۹٠-٩]+"
            defaultValue={max || ''}
          />
        </Label>
        <Button className="button button-dark">پیشنهاد بده</Button>
        <Button type="button" className="text-link" onClick={() => setFilters({})}>
          پاک کردن
        </Button>
      </form>
      {max && min > max ? (
        <p role="alert">حداقل قیمت باید از حداکثر کمتر باشد.</p>
      ) : (
        <>
          <h2>{formatNumber(items.length)} پیشنهاد موجود</h2>
          <Picks items={items} />
        </>
      )}
    </>
  )
}

export function Discover({ page }: { page: 'compare' | 'finder' }) {
  return (
    <section className="shell discover">
      {page === 'compare' ? <Compare /> : <Finder />}
    </section>
  )
}
