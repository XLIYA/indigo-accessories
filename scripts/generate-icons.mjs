import { writeFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Sparkle } from 'lucide-react'
import { Resvg } from '@resvg/resvg-js'

// Browsers and install manifests need files, so render the same Lucide mark at build time.
function sparkle(size, viewBox) {
  return renderToStaticMarkup(
    createElement(Sparkle, {
      size,
      viewBox,
      color: '#e85aa7',
      fill: '#e85aa7',
      strokeWidth: 1,
    }),
  )
}
const output = (file, contents) =>
  writeFileSync(new URL('../public/' + file, import.meta.url), contents)
output('favicon.svg', sparkle(64, '0 0 24 24') + '\n')
for (const [file, size, viewBox] of [
  ['pwa-64x64.png', 64, '0 0 24 24'],
  ['pwa-192x192.png', 192, '0 0 24 24'],
  ['pwa-512x512.png', 512, '0 0 24 24'],
  ['apple-touch-icon-180x180.png', 180, '-2 -2 28 28'],
  ['maskable-icon-512x512.png', 512, '-3 -3 30 30'],
]) {
  const image = new Resvg(sparkle(size, viewBox), { background: '#f8f5ef' })
  output(file, image.render().asPng())
}
