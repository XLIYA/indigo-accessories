import { Badge } from '../../components/ui/badge'
import * as LayoutUI from '../../components/ui/layout'
import { demoReviews } from '../../lib/demo-data'
import { HomeLoading } from '../../components/ui/Loading'
import { thumbnail } from '../../lib/thumbnail'
import { Hero } from './Hero'
import { ArrowLeft, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
const storyImage = '/products/moon-necklace-lifestyle.jpg'
import { BrandSparkle } from '../../components/ui/BrandSparkle'
import { useStore } from '../../context/useStore'
import { ProductCard } from '../shop/ProductCard'
import { ReviewForm } from '../reviews/ReviewForm'
import { ReviewList } from '../reviews/ReviewList'

export function HomePage() {
  const { ready, products, categories, reviews, likedProductIds, toggleLike } = useStore()
  const featured = products.filter((product) => product.featured).slice(0, 8)
  const featuredReviews = reviews.filter((review) => review.featured).slice(0, 3)

  return (
    <>
      <Hero />
      {!ready ? (
        <HomeLoading />
      ) : (
        <>
          <LayoutUI.Region as="section" className="section shell" id="categories">
            <LayoutUI.Box className="section-heading">
              <LayoutUI.Box>
                <Badge className="eyebrow latin">SHOP BY MOOD</Badge>
                <LayoutUI.Heading as="h2">امروز دنبال چی هستی؟</LayoutUI.Heading>
              </LayoutUI.Box>
              <BrandSparkle color="periwinkle" size={48} rotation={20} />
            </LayoutUI.Box>
            <LayoutUI.Box className="category-grid">
              {categories.map((category, index) => (
                <Link
                  to={`/collections/${category.slug}`}
                  className={`category-card category-card-${(index % 3) + 1}`}
                  key={category.id}
                >
                  <LayoutUI.Image
                    loading="lazy"
                    src={category.image}
                    srcSet={thumbnail(category.image)}
                    alt=""
                  />
                  <LayoutUI.Box>
                    <LayoutUI.Inline as="strong">{category.name}</LayoutUI.Inline>
                    <ArrowLeft size={18} />
                  </LayoutUI.Box>
                </Link>
              ))}
            </LayoutUI.Box>
          </LayoutUI.Region>

          <LayoutUI.Region as="section" className="section product-section">
            <LayoutUI.Box className="shell">
              <LayoutUI.Box className="section-heading">
                <LayoutUI.Box>
                  <Badge className="eyebrow latin">OUR PICKS</Badge>
                  <LayoutUI.Heading as="h2">انتخاب‌های ایندیگو</LayoutUI.Heading>
                </LayoutUI.Box>
                <Link to="/shop" className="text-link">
                  دیدن همه <ArrowLeft />
                </Link>
              </LayoutUI.Box>
              <LayoutUI.Box className="product-grid">
                {featured.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    liked={likedProductIds.includes(product.id)}
                    onToggleLike={toggleLike}
                  />
                ))}
              </LayoutUI.Box>
            </LayoutUI.Box>
          </LayoutUI.Region>

          <LayoutUI.Region as="section" className="story-section" id="story">
            <LayoutUI.Box className="shell story-grid">
              <LayoutUI.Box className="story-image">
                <LayoutUI.Image
                  loading="lazy"
                  src={storyImage}
                  alt="گردنبند هلال ایندیگو در استایل شب"
                />
                <LayoutUI.Text className="story-note latin">
                  A LITTLE BOLD
                  <LayoutUI.LineBreak />A LOT YOU
                </LayoutUI.Text>
              </LayoutUI.Box>
              <LayoutUI.Box className="story-copy">
                <Badge className="eyebrow latin">OUR STORY</Badge>
                <LayoutUI.Heading as="h2">فیروزه کنار صدف</LayoutUI.Heading>
                <LayoutUI.Paragraph>
                  یک دستبند فیروزه‌ای کنار صدف سفید، یا هلال نقره‌ای روی پارچه سرمه‌ای؟ در
                  ایندیگو می‌توانی از یک رنگ شروع کنی و باقی ترکیب را از بین کیف، عینک و
                  زیورآلات پیدا کنی.
                </LayoutUI.Paragraph>
                <LayoutUI.Box className="story-points">
                  <LayoutUI.Text>
                    <Sparkles /> انتخاب‌های محدود و خاص
                  </LayoutUI.Text>
                  <LayoutUI.Text>
                    <Sparkles /> بسته‌بندی آماده هدیه
                  </LayoutUI.Text>
                </LayoutUI.Box>
              </LayoutUI.Box>
            </LayoutUI.Box>
          </LayoutUI.Region>

          <LayoutUI.Region as="section" className="section reviews-section" id="reviews">
            <LayoutUI.Box className="shell">
              <LayoutUI.Box className="section-heading">
                <LayoutUI.Box>
                  <Badge className="eyebrow latin">YOUR NOTES</Badge>
                  <LayoutUI.Heading as="h2">نظرهای شما</LayoutUI.Heading>
                </LayoutUI.Box>
              </LayoutUI.Box>
              {!featuredReviews.length && (
                <LayoutUI.Inline as="small" className="sample-note">
                  نظرهای نمونه برای نمایش فروشگاه
                </LayoutUI.Inline>
              )}
              <ReviewList
                reviews={featuredReviews.length ? featuredReviews : demoReviews.slice(0, 3)}
              />
              <LayoutUI.Box className="service-review-box">
                <LayoutUI.Box>
                  <Badge className="eyebrow latin">TELL US</Badge>
                  <LayoutUI.Heading as="h3">تجربه تو چطور بود؟</LayoutUI.Heading>
                  <LayoutUI.Paragraph>
                    از انتخاب محصول تا دریافت بسته، تجربه‌ات را بنویس.
                  </LayoutUI.Paragraph>
                </LayoutUI.Box>
                <ReviewForm type="service" compact />
              </LayoutUI.Box>
            </LayoutUI.Box>
          </LayoutUI.Region>
        </>
      )}
    </>
  )
}
