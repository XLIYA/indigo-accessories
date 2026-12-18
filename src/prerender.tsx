import * as LayoutUI from './components/ui/layout'
import { renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { AppHeader } from './components/AppHeader'
import { MobileNav } from './components/MobileNav'
import { Hero } from './features/home/Hero'

// Only public elements that don't depend on a session or live stock.
export const landing = renderToStaticMarkup(
  <StaticRouter location="/">
    <AppHeader categories={[]} />
    <LayoutUI.Region as="main" id="main-content">
      <Hero />
    </LayoutUI.Region>
    <MobileNav />
  </StaticRouter>,
)
