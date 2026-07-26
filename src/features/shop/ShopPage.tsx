import { Search, X } from 'lucide-react'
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
  const [query, setQuery] = useState(searchParams.get('q') ?? '')
  const category = searchParams.get('category') ?? 'all'
  const availability = searchParams.get('stock') ?? 'all'
  const sort = searchParams.get('sort') ?? 'featured'

  const visibleProducts = useMemo(() => {
    const searched = searchProducts(products, query)
      .filter(
        (product) =>
          category === 'all' ||
          product.categories.some((item) => item.slug === category),
      )
      .filter(
        (product) =>
          availability === 'all' ||
          (availability === 'in-stock' && product.inStock) ||
          (availability === 'out-of-stock' && !product.inStock),
      )

    return searched.toSorted((a, b) => {
      if (sort === 'price-asc') return a.price - b.price
      if (sort === 'price-desc') return b.price - a.price
      if (sort === 'newest') return b.id.localeCompare(a.id)
      return Number(b.featured) - Number(a.featured)
    })
  }, [availability, category, products, query, sort])

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams)
    if (value === 'all') next.delete(key)
    else next.set(key, value)
    setSearchParams(next)
  }

  function clearFilters() {
    setQuery('')
    setSearchParams({})
  }

  return (
    <div className="shop-page shell">
      <header className="page-hero compact-hero">
        <div>
          <span className="eyebrow latin">FIND YOUR PIECE</span>
          <h1>فروشگاه ایندیگو</h1>
          {/* <p>با جست‌وجوی دقیق یا حال امروزت، قطعه مناسب را پیدا کن.</p> */}
        </div>
        <StarIcon size={76} color="pink" rotation={-10} />
      </header>

      <div className="shop-toolbar">
        <label className="search-field">
          <Search />
          <span className="sr-only">جست‌وجوی محصول</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="نام محصول، دسته یا برچسب..."
            autoFocus={searchParams.get('focus') === 'search'}
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} aria-label="پاک کردن جست‌وجو">
              <X />
            </button>
          )}
        </label>

        <div className="filter-row" aria-label="فیلتر دسته‌بندی">
          <button
            type="button"
            className={category === 'all' ? 'is-active' : ''}
            onClick={() => updateParam('category', 'all')}
          >
            همه
          </button>
          {categories.map((item) => (
            <button
              type="button"
              key={item.id}
              className={category === item.slug ? 'is-active' : ''}
              onClick={() => updateParam('category', item.slug)}
            >
              {item.name}
            </button>
          ))}
        </div>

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

      <div className="results-summary">
        <span>{visibleProducts.length.toLocaleString('fa-IR')} محصول</span>
        {(query || category !== 'all' || availability !== 'all') && (
          <button type="button" className="text-link" onClick={clearFilters}>
            پاک کردن فیلترها
          </button>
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
          <button type="button" className="button button-dark" onClick={clearFilters}>
            نمایش همه محصولات
          </button>
        </div>
      )}
    </div>
  )
}
