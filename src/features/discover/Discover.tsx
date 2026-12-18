import { fitsPortrait } from '../../lib/frames'
import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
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
function MirrorPortrait() {
  return (
    <svg viewBox="0 0 400 400" className="mirror-model" aria-hidden="true">
      <circle cx="200" cy="204" r="180" fill="#fffdf8" stroke="currentColor" />
      <g
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path fill="#342339" d="M75 354Q61 290 63 181C61 -30 323 -9 335 161L334 350Z" />
        <path fill="#d4e86a" d="M57 400Q69 340 177 320H223Q330 339 343 400Z" />
        <path fill="#f3b79c" d="M166 281L163 325Q200 386 237 325L234 281Z" />
        <g fill="#ffcbb2">
          <ellipse cx="93" cy="223" rx="19" ry="25" />
          <ellipse cx="307" cy="223" rx="19" ry="25" />
          <path d="M92 180Q95 57 202 63Q300 66 308 180L301 241Q287 296 222 319Q200 327 178 319Q113 296 99 241Z" />
        </g>
        <path
          fill="#342339"
          d="M88 177Q108 84 190 58C190 124 257 141 313 168Q317 50 190 46Q75 57 88 177Z"
        />
        <path
          fill="none"
          d="M123 168Q149 154 173 167M227 167Q251 154 277 168M201 211L195 234L203 236"
        />
        <path
          fill="#fff"
          d="M120 196Q147 176 172 198Q150 215 120 196ZM280 196Q253 176 228 198Q250 215 280 196Z"
        />
        <circle cx="148" cy="196" r="9" />
        <circle cx="252" cy="196" r="9" />
        <path
          fill="#e85aa7"
          d="M174 264Q190 253 200 260Q210 253 226 264Q200 289 174 264Z"
        />
        <path
          fill="#ffdeed"
          d="M89 238l5 13 12 4-12 5-5 13-5-13-12-5 12-4zM311 238l5 13 12 4-12 5-5 13-5-13-12-5 12-4z"
        />
      </g>
    </svg>
  )
}
function TryOn() {
  const { products } = useStore(),
    [params, setParams] = useSearchParams()
  const items = products.filter(
    (p) => p.categories.some((c) => c.slug === 'glasses') && fitsPortrait(p.slug),
  )
  const item =
    items.find((p) => p.slug === params.get('item')) ||
    items.find((p) => p.slug === 'balenciaga-cat') ||
    items[0]
  const [photo, setPhoto] = useState(''),
    [x, setX] = useState(50),
    [y, setY] = useState(43),
    [size, setSize] = useState(64),
    [angle, setAngle] = useState(0)
  return (
    <>
      <h1>پرو عینک</h1>
      {item ? (
        <div className="try-grid">
          <div className="mirror">
            {photo ? <img src={photo} alt="عکس صورت شما" /> : <MirrorPortrait />}
            <img
              className="frame-layer"
              style={{
                width: size + '%',
                left: x + '%',
                top: (item.slug === 'balenciaga-cat' ? y : y + 6) + '%',
                transform: 'translate(-50%,-50%) rotate(' + angle + 'deg)',
              }}
              src={item.images[0]}
              alt={item.name}
            />
          </div>
          <div className="paper fields">
            <Label>
              مدل عینک
              <SelectField
                value={item.slug}
                onChange={(e) => setParams({ item: e.target.value }, { replace: true })}
              >
                {items.map((p) => (
                  <option key={p.id} value={p.slug}>
                    {p.name}
                  </option>
                ))}
              </SelectField>
            </Label>
            <Label className="photo-choice">
              {photo ? 'تغییر عکس' : 'انتخاب عکس صورت (اختیاری)'}
              <Input
                type="file"
                className="sr-only"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (!file || !/^image\/(png|jpeg|webp)$/.test(file.type)) return
                  e.target.value = ''
                  const reader = new FileReader()
                  reader.onload = () => setPhoto(String(reader.result))
                  reader.readAsDataURL(file)
                }}
              />
            </Label>
            <small>عکس فقط روی دستگاهت نمایش داده می‌شود. اندازهٔ عینک تقریبی است.</small>
            {photo && (
              <Button className="text-link" onClick={() => setPhoto('')}>
                حذف عکس
              </Button>
            )}
            {(
              [
                ['اندازه', size, setSize, 15, 140],
                ['افقی', x, setX, 0, 100],
                ['عمودی', y, setY, 0, 100],
                ['چرخش', angle, setAngle, -180, 180],
              ] as const
            ).map(([label, v, set, low, high]) => (
              <Label key={label}>
                {label}
                <Input
                  dir="ltr"
                  type="range"
                  min={low}
                  max={high}
                  value={v}
                  onChange={(e) => set(Number(e.target.value))}
                />
              </Label>
            ))}
            <Link to={'/product/' + item.slug} className="button button-dark">
              {formatPrice(item.price)} · مشاهده
            </Link>
          </div>
        </div>
      ) : (
        <Link to="/shop">بازگشت به فروشگاه</Link>
      )}
    </>
  )
}
export function Discover() {
  const path = useLocation().pathname
  return (
    <section className="shell discover">
      {path === '/compare' ? <Compare /> : path === '/finder' ? <Finder /> : <TryOn />}
    </section>
  )
}
