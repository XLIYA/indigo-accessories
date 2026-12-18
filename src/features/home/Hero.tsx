import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { MoodShowcase } from './MoodShowcase'
export function Hero() {
  return (
    <section className="hero-section">
      <div className="hero-copy shell">
        <span className="eyebrow latin">INDIGO ACCESSORIES</span>
        <h1>
          رنگِ امروزت چیه؟
          <span className="latin hero-english">
            WEAR YOUR
            <br /> MOOD
          </span>
        </h1>

        <div className="hero-actions">
          <Link to="/shop" className="button button-dark">
            دیدن محصولات <ArrowLeft />
          </Link>
          <a href="#story" className="button button-ghost">
            قصه ایندیگو
          </a>
        </div>
      </div>
      <MoodShowcase />
      <div className="hero-marquee" aria-hidden="true">
        <span className="latin">
          {'INDIGO ACCESSORIES ✦ MADE FOR YOUR MOOD ✦ '.repeat(14)}
        </span>
      </div>
    </section>
  )
}
