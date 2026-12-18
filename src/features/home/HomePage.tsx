import { demoReviews } from '../../lib/demo-data'
import { Skeleton } from '../../components/ui/Controls'
import { thumbnail } from '../../lib/thumbnail'
import { Hero } from './Hero'
import { ArrowLeft, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
const storyImage = '/products/moon-necklace-lifestyle.jpg'
import { StarIcon } from '../../components/StarIcon'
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
        <div className="shell catalog-pending">
          <Skeleton />
        </div>
      ) : (
        <>
          <section className="section shell" id="categories">
            <div className="section-heading">
              <div>
                <span className="eyebrow latin">SHOP BY MOOD</span>
                <h2>امروز دنبال چی هستی؟</h2>
              </div>
              <StarIcon color="periwinkle" size={48} rotation={20} />
            </div>
            <div className="category-grid">
              {categories.map((category, index) => (
                <Link
                  to={`/collections/${category.slug}`}
                  className={`category-card category-card-${(index % 3) + 1}`}
                  key={category.id}
                >
                  <img
                    loading="lazy"
                    src={category.image}
                    srcSet={thumbnail(category.image)}
                    alt=""
                  />
                  <div>
                    <strong>{category.name}</strong>
                    <ArrowLeft size={18} />
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section className="section product-section">
            <div className="shell">
              <div className="section-heading">
                <div>
                  <span className="eyebrow latin">OUR PICKS</span>
                  <h2>انتخاب‌های ایندیگو</h2>
                </div>
                <Link to="/shop" className="text-link">
                  دیدن همه <ArrowLeft />
                </Link>
              </div>
              <div className="product-grid">
                {featured.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    liked={likedProductIds.includes(product.id)}
                    onToggleLike={toggleLike}
                  />
                ))}
              </div>
            </div>
          </section>

          <section className="story-section" id="story">
            <div className="shell story-grid">
              <div className="story-image">
                <img
                  loading="lazy"
                  src={storyImage}
                  alt="گردنبند هلال ایندیگو در استایل شب"
                />
                <span className="story-note latin">
                  A LITTLE BOLD
                  <br />A LOT YOU
                </span>
              </div>
              <div className="story-copy">
                <span className="eyebrow latin">OUR STORY</span>
                <h2>فیروزه کنار صدف</h2>
                <p>
                  یک دستبند فیروزه‌ای کنار صدف سفید، یا هلال نقره‌ای روی پارچه سرمه‌ای؟ در
                  ایندیگو می‌توانی از یک رنگ شروع کنی و باقی ترکیب را از بین کیف، عینک و
                  زیورآلات پیدا کنی.
                </p>
                <div className="story-points">
                  <span>
                    <Sparkles /> انتخاب‌های محدود و خاص
                  </span>
                  <span>
                    <Sparkles /> بسته‌بندی آماده هدیه
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="section reviews-section" id="reviews">
            <div className="shell">
              <div className="section-heading">
                <div>
                  <span className="eyebrow latin">YOUR NOTES</span>
                  <h2>نظرهای شما</h2>
                </div>
              </div>
              {!featuredReviews.length && (
                <small className="sample-note">نظرهای نمونه برای نمایش فروشگاه</small>
              )}
              <ReviewList
                reviews={featuredReviews.length ? featuredReviews : demoReviews.slice(0, 3)}
              />
              <div className="service-review-box">
                <div>
                  <span className="eyebrow latin">TELL US</span>
                  <h3>تجربه تو چطور بود؟</h3>
                  <p>از انتخاب محصول تا دریافت بسته، تجربه‌ات را بنویس.</p>
                </div>
                <ReviewForm type="service" compact />
              </div>
            </div>
          </section>
        </>
      )}
    </>
  )
}
