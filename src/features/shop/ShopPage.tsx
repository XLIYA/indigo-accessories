import { Label, Input, Button } from '../../components/ui/Controls'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { ProductRail } from './ProductRail'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CustomSelect } from '../../components/CustomSelect'
import { StarIcon } from '../../components/StarIcon'
import { useStore } from '../../context/useStore'
import { searchProducts } from '../../lib/search'
import { ProductCard } from './ProductCard'

const availabilityOptions = [
  { value: 'all', label: 'همه محصولات' },
  { value: 'in-stock', label: 'فقط موجود' },
  { value: 'out-of-stock', label: 'ناموجود' },
]

const sortOptions = [
  { value: 'featured', label: 'پیشنهاد ایندیگو' },
  { value: 'newest', label: 'تازه‌ترین' },
  { value: 'price-asc', label: 'ارزان‌ترین' },
  { value: 'price-desc', label: 'گران‌ترین' },
]

export function ShopPage() {
  const { products, categories, likedProductIds, toggleLike } = useStore()
  const [searchParams, setSearchParams] = useSearchParams()
  const [expanded, setExpanded] = useState(false)
  const query = searchParams.get('q') ?? ''
  const delayedQuery = useDebouncedValue(query, 280)
  const setQuery = (q: string) => {
    const next = new URLSearchParams(searchParams)
    if (q) next.set('q', q)
    else next.delete('q')
    setSearchParams(next, { replace: true })
  }
  const { slug } = useParams(),
    navigate = useNavigate()
  const category = slug ?? searchParams.get('category') ?? 'all'
  const collection = categories.find((c) => c.slug === slug)
  const ceiling = Math.max(...products.map((p) => p.price), 1)
  const maxPrice = Math.min(
    ceiling,
    Math.max(0, Number(searchParams.get('max') || ceiling) || ceiling),
  )
  const availability = searchParams.get('stock') ?? 'all'
  const sort = searchParams.get('sort') ?? 'featured'

  const visibleProducts = useMemo(() => {
    const searched = searchProducts(products, delayedQuery)
      .filter((p) => p.price <= maxPrice)
      .filter(
        (product) =>
          category === 'all' || product.categories.some((item) => item.slug === category),
      )
      .filter(
        (product) =>
          availability === 'all' ||
          (availability === 'in-stock' && product.inStock) ||
          (availability === 'out-of-stock' && !product.inStock),
      )

    if (sort === 'newest') return searched
    return searched.toSorted((a, b) => {
      if (sort === 'price-asc') return a.price - b.price
      if (sort === 'price-desc') return b.price - a.price
      return Number(b.featured) - Number(a.featured)
    })
  }, [availability, category, products, delayedQuery, sort, maxPrice])

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams)
    if (value === 'all') next.delete(key)
    else next.set(key, value)
    if (slug && key === 'category') navigate('/shop?' + next.toString())
    else setSearchParams(next)
  }

  function clearFilters() {
    if (slug) navigate('/shop')
    else setSearchParams({})
  }

  return (
    <div className="shop-page shell">
      <header className="page-hero compact-hero">
        <div>
          <span className="eyebrow latin">FIND YOUR PIECE</span>
          <h1>{slug ? (collection?.name ?? 'مجموعه پیدا نشد') : 'اکسسوری زنانه'}</h1>
        </div>
        <div className="shop-tools">
          <Link to="/try-on">پرو عینک</Link>
          <Link to="/compare">مقایسه</Link>
          <Link to="/finder">راهنمای خرید</Link>
        </div>
        <StarIcon size={76} color="pink" rotation={-10} />
      </header>

      <div className="shop-toolbar">
        <Label className="search-field">
          <Search />
          <span className="sr-only">جست‌وجوی محصول</span>
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="نام محصول، دسته یا برچسب..."
            autoFocus={searchParams.get('focus') === 'search'}
          />
          {query && (
            <Button
              type="button"
              onClick={() => setQuery('')}
              aria-label="پاک کردن جست‌وجو"
            >
              <X />
            </Button>
          )}
        </Label>

        <div className="filter-row" aria-label="فیلتر دسته‌بندی">
          <Button
            type="button"
            className={category === 'all' ? 'is-active' : ''}
            onClick={() => updateParam('category', 'all')}
          >
            همه
          </Button>
          {categories.map((item) => (
            <Button
              type="button"
              key={item.id}
              className={category === item.slug ? 'is-active' : ''}
              onClick={() => updateParam('category', item.slug)}
            >
              {item.name}
            </Button>
          ))}
        </div>

        <Button
          className="refine"
          type="button"
          aria-expanded={expanded}
          aria-controls="shop-filters"
          onClick={() => setExpanded(!expanded)}
        >
          <SlidersHorizontal size={17} /> فیلتر و مرتب‌سازی{' '}
          {availability !== 'all' || maxPrice < ceiling || sort !== 'featured'
            ? '· فعال'
            : ''}
          <span>{expanded ? '−' : '+'}</span>
        </Button>
        <div
          id="shop-filters"
          className={expanded ? 'filter-options visible' : 'filter-options'}
        >
          <Label className="price-filter">
            <span>تا {maxPrice.toLocaleString('fa-IR')} تومان</span>
            <Input
              type="range"
              min={Math.min(100000, ceiling)}
              max={ceiling}
              step={ceiling % 10000 === 0 ? 10000 : 1}
              value={maxPrice}
              onChange={(e) => {
                const next = new URLSearchParams(searchParams)
                if (+e.target.value === ceiling) next.delete('max')
                else next.set('max', e.target.value)
                setSearchParams(next, { replace: true })
              }}
            />
          </Label>
          <div className="select-filters">
            <CustomSelect
              label="موجودی"
              value={availability}
              options={availabilityOptions}
              onChange={(value) => updateParam('stock', value)}
            />
            <CustomSelect
              label="مرتب‌سازی"
              value={sort}
              options={sortOptions}
              onChange={(value) => updateParam('sort', value)}
            />
          </div>
        </div>
      </div>

      <div
        className="results-summary"
        aria-live="polite"
        aria-busy={delayedQuery !== query}
      >
        <span>{visibleProducts.length.toLocaleString('fa-IR')} محصول</span>
        {(query ||
          category !== 'all' ||
          availability !== 'all' ||
          sort !== 'featured' ||
          maxPrice < ceiling) && (
          <Button type="button" className="text-link" onClick={clearFilters}>
            پاک کردن فیلترها
          </Button>
        )}
      </div>

      {visibleProducts.length > 0 ? (
        <div className="product-grid shop-grid">
          {visibleProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              liked={likedProductIds.includes(product.id)}
              onToggleLike={toggleLike}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state large-empty">
          <StarIcon color="periwinkle" size={64} />
          <h2>چیزی با این مشخصات پیدا نشد</h2>
          <p>عبارت دقیق‌تری امتحان کن یا فیلترها را پاک کن.</p>
          <Button type="button" className="button button-dark" onClick={clearFilters}>
            نمایش همه محصولات
          </Button>
        </div>
      )}
      <ProductRail />
    </div>
  )
}
