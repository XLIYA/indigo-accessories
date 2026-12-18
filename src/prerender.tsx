import { renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { AppHeader } from './components/AppHeader'
import { MobileNav } from './components/MobileNav'
import { Hero } from './features/home/Hero'

// Only public elements that don't depend on a session or live stock.
export const landing = renderToStaticMarkup(
  <StaticRouter location="/">
    <AppHeader categories={[]} />
    <main id="main-content">
      <Hero />
    </main>
    <MobileNav />
  </StaticRouter>,
)
