import { Badge } from '../../components/ui/badge'
import * as LayoutUI from '../../components/ui/layout'
import { Link } from 'react-router-dom'
import { Fragment } from 'react'
import { ArrowLeft, Sparkle } from 'lucide-react'
import { MoodShowcase } from './MoodShowcase'
export function Hero() {
  return (
    <LayoutUI.Region as="section" className="hero-section">
      <LayoutUI.Box className="hero-copy shell">
        <Badge className="eyebrow latin">INDIGO ACCESSORIES</Badge>
        <LayoutUI.Heading as="h1">
          رنگِ امروزت چیه؟
          <LayoutUI.Text className="latin hero-english">
            WEAR YOUR
            <LayoutUI.LineBreak /> MOOD
          </LayoutUI.Text>
        </LayoutUI.Heading>

        <LayoutUI.Box className="hero-actions">
          <Link to="/shop" className="button button-dark">
            دیدن محصولات <ArrowLeft />
          </Link>
          <LayoutUI.Anchor href="#story" className="button button-ghost">
            قصه ایندیگو
          </LayoutUI.Anchor>
        </LayoutUI.Box>
      </LayoutUI.Box>
      <MoodShowcase />
      <LayoutUI.Box className="hero-marquee" aria-hidden="true">
        <LayoutUI.Text className="latin">
          {Array.from({ length: 14 }, (_, index) => (
            <Fragment key={index}>
              INDIGO ACCESSORIES{' '}
              <Sparkle size={13} fill="currentColor" aria-hidden="true" /> MADE FOR YOUR
              MOOD <Sparkle size={13} fill="currentColor" aria-hidden="true" />{' '}
            </Fragment>
          ))}
        </LayoutUI.Text>
      </LayoutUI.Box>
    </LayoutUI.Region>
  )
}
