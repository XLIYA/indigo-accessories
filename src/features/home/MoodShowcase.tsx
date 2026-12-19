import * as LayoutUI from '../../components/ui/layout'
import { Button } from '../../components/ui/Controls'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BrandSparkle } from '../../components/ui/BrandSparkle'

const moods = [
  {
    name: 'فیروزه‌ای',
    tone: '#63cfcd',
    photo: '/hero.webp',
    alt: 'دستبندهای فیروزه و صدف',
    category: 'bracelets',
    extra: '/catalog/157-0.webp',
    extraName: 'عینک پیکسلی',
    extraCategory: 'glasses',
  },
  {
    name: 'صورتی',
    tone: '#f79ac7',
    photo: '/products/bracelets-summer-lifestyle.jpg',
    alt: 'دستبندهای رنگی',
    category: 'bracelets',
    extra: '/catalog/174-0.webp',
    extraName: 'کیف آبی آسمان',
    extraCategory: 'bags',
  },
  {
    name: 'نیلی',
    tone: '#839cff',
    photo: '/products/moon-necklace-lifestyle.jpg',
    alt: 'گردنبند هلال',
    category: 'necklaces',
    extra: '/catalog/184-0.webp',
    extraName: 'گوشواره برگ انجیری',
    extraCategory: 'earrings',
  },
]
export function MoodShowcase() {
  const [active, setActive] = useState(0)
  const mood = moods[active]
  const [changed, setChanged] = useState(false)
  function pick(i: number) {
    setChanged(true)
    setActive(i)
  }
  return (
    <LayoutUI.Box className="hero-visual">
      <Link
        className="mood-frame"
        to={'/shop?category=' + mood.category}
        style={{ background: mood.tone }}
      >
        <LayoutUI.Image
          key={mood.photo}
          className={changed ? 'reveal-mood' : undefined}
          src={mood.photo}
          fetchPriority="high"
          alt={mood.alt}
        />
      </Link>
      <Button
        type="button"
        className="hero-sticker"
        aria-label="نمایش رنگ بعدی"
        onClick={() => pick((active + 1) % moods.length)}
      >
        رنگ
        <LayoutUI.LineBreak />
        بعدی!
      </Button>
      <Link
        to={'/shop?category=' + mood.extraCategory}
        className={'cutout piece-' + active}
      >
        <LayoutUI.Image key={mood.extra} src={mood.extra} alt={mood.extraName} />
      </Link>
      <BrandSparkle className="floating-star star-one" size={82} rotation={12} />
      <BrandSparkle
        className="floating-star star-two"
        size={58}
        color="periwinkle"
        rotation={-16}
      />
      <LayoutUI.Box className="mood-picker" role="group" aria-label="رنگ امروز">
        {moods.map((m, i) => (
          <Button
            type="button"
            key={m.name}
            aria-pressed={i === active}
            aria-label={m.name}
            onClick={() => pick(i)}
          >
            <LayoutUI.Text style={{ backgroundColor: m.tone }} />
          </Button>
        ))}
      </LayoutUI.Box>
    </LayoutUI.Box>
  )
}
