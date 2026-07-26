import { ArrowLeft, Sparkles } from 'lucide-react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import heroImage from '../../assets/products/turquoise-bracelets-lifestyle.jpg'
import storyImage from '../../assets/products/moon-necklace-lifestyle.jpg'
import { StarIcon } from '../../components/StarIcon'
import { useStore } from '../../context/useStore'
import { ProductCard } from '../shop/ProductCard'
import { ReviewForm } from '../reviews/ReviewForm'
import { ReviewList } from '../reviews/ReviewList'

export function HomePage() {
  const {
    products,
    categories,
    reviews,
    likedProductIds,
    toggleLike,
  } = useStore()
  const featured = products.filter((product) => product.featured).slice(0, 4)
  const featuredReviews = reviews
    .filter((review) => review.featured)
    .slice(0, 3)

  return (
    <>
      <section className="hero-section">
        <div className="hero-copy shell">
          <motion.span
            className="eyebrow latin"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
          >
            NEW DROP · 2026
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
          >
            هر روز، یک حال تازه
            <span className="latin hero-english">WEAR YOUR MOOD</span>
          </motion.h1>
          {/* <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            اکسسوری‌های جسور، رنگی و انتخاب‌شده برای استایل‌هایی که قرار نیست
            شبیه بقیه باشند.
          </motion.p> */}
          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.22 }}
          >
            <Link to="/shop" className="button button-dark">
              دیدن مجموعه <ArrowLeft />
            </Link>
            <a href="#story" className="button button-ghost">
              قصه ایندیگو
            </a>
          </motion.div>
        </div>
        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7 }}
        >
          <img src={heroImage} alt="دستبندهای ایندیگو در استایل روزمره" />
          <span className="hero-sticker latin">INDIGO<br />MOOD</span>
          <StarIcon className="floating-star star-one" size={82} rotation={12} />
          <StarIcon
            className="floating-star star-two"
            size={58}
            color="periwinkle"
            rotation={-16}
          />
        </motion.div>
        <div className="hero-marquee" aria-hidden="true">
          <span className="latin">
            INDIGO ACCESSORIES ✦ MADE FOR YOUR MOOD ✦ INDIGO ACCESSORIES ✦
          </span>
        </div>
      </section>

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
              to={`/shop?category=${category.slug}`}
              className={`category-card category-card-${index + 1}`}
              key={category.id}
            >
              <img src={category.image} alt="" />
              <div>
                <strong>{category.name}</strong>
                <span>{category.description}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="section product-section">
        <div className="shell">
          <div className="section-heading">
            <div>
              <span className="eyebrow latin">BEST SELLERS</span>
              <h2>محبوب‌های ایندیگو</h2>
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
            <img src={storyImage} alt="گردنبند هلال ایندیگو در استایل شب" />
            <span className="story-note latin">A LITTLE BOLD<br />A LOT YOU</span>
          </div>
          <div className="story-copy">
            <span className="eyebrow latin">OUR STORY</span>
            <h2>برای آن بخش از تو که دوست ندارد معمولی باشد.</h2>
            <p>
              ایندیگو از بازی با رنگ، فرم و خاطره ساخته شده. هر قطعه را انتخاب
              می‌کنیم تا کنار لباس‌هایت فقط «زیبا» نباشد؛ چیزی از حال و شخصیت
              تو را هم تعریف کند.
            </p>
            <div className="story-points">
              <span><Sparkles /> انتخاب‌های محدود و خاص</span>
              <span><Sparkles /> بسته‌بندی آماده هدیه</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section reviews-section" id="reviews">
        <div className="shell">
          <div className="section-heading">
            <div>
              <span className="eyebrow latin">REAL PEOPLE, REAL MOOD</span>
              <h2>شما درباره ایندیگو گفتید</h2>
            </div>
          </div>
          <ReviewList reviews={featuredReviews} />
          <div className="service-review-box">
            <div>
              <span className="eyebrow latin">TELL US</span>
              <h3>تجربه تو چطور بود؟</h3>
              <p>نظر واقعی تو کمک می‌کند انتخاب‌های بعدی بهتر باشند.</p>
            </div>
            <ReviewForm type="service" compact />
          </div>
        </div>
      </section>
    </>
  )
}
