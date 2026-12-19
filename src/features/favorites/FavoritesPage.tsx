import { Empty } from '../../components/ui/empty'
import { Badge } from '../../components/ui/badge'
import * as LayoutUI from '../../components/ui/layout'
import { ArrowLeft, Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BrandSparkle } from '../../components/ui/BrandSparkle'
import { useStore } from '../../context/useStore'
import { ProductCard } from '../shop/ProductCard'

export function FavoritesPage() {
  const { products, likedProductIds, toggleLike } = useStore()
  const likedProducts = products.filter((product) => likedProductIds.includes(product.id))

  return (
    <LayoutUI.Box className="favorites-page shell">
      <LayoutUI.Region as="header" className="favorites-hero">
        <LayoutUI.Box>
          <Badge className="eyebrow latin">SAVED FOR YOUR MOOD</Badge>
          <LayoutUI.Heading as="h1">پسندیده‌های تو</LayoutUI.Heading>
          <LayoutUI.Paragraph>
            انتخاب‌هایی که برای بعد نگه داشتی، همیشه همین‌جا منتظرت می‌مانند.
          </LayoutUI.Paragraph>
        </LayoutUI.Box>
        <LayoutUI.Box
          className="favorites-count"
          aria-label={`${likedProducts.length.toLocaleString('fa-IR')} محصول پسندیده`}
        >
          <Heart fill="currentColor" aria-hidden="true" />
          <LayoutUI.Inline as="strong">
            {likedProducts.length.toLocaleString('fa-IR')}
          </LayoutUI.Inline>
          <LayoutUI.Text>محصول</LayoutUI.Text>
        </LayoutUI.Box>
      </LayoutUI.Region>

      {likedProducts.length > 0 ? (
        <>
          <LayoutUI.Box className="favorites-toolbar">
            <LayoutUI.Text>
              {likedProducts.length.toLocaleString('fa-IR')} انتخاب ذخیره‌شده
            </LayoutUI.Text>
            <Link to="/shop" className="text-link">
              ادامهٔ دیدن فروشگاه <ArrowLeft />
            </Link>
          </LayoutUI.Box>
          <LayoutUI.Box className="product-grid">
            {likedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                liked
                onToggleLike={toggleLike}
              />
            ))}
          </LayoutUI.Box>
        </>
      ) : (
        <Empty className="empty-state favorites-empty">
          <BrandSparkle color="periwinkle" size={68} rotation={14} />
          <LayoutUI.Heading as="h2">هنوز چیزی را برای بعد نگه نداشتی</LayoutUI.Heading>
          <LayoutUI.Paragraph>
            قلب کنار هر محصول را بزن تا انتخاب‌هایت اینجا جمع شوند.
          </LayoutUI.Paragraph>
          <Link to="/shop" className="button button-dark">
            رفتن به فروشگاه <ArrowLeft />
          </Link>
        </Empty>
      )}
    </LayoutUI.Box>
  )
}
