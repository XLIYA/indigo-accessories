// Use a compact cover in grids, keeping the original URL for full-screen views.
const thumbnails = new Set(
  Object.keys(import.meta.glob('/public/thumbs/*.webp', { query: '?url' })),
)
export function thumbnail(url: string) {
  const match = /^\/(?:products|catalog)\/([a-z0-9-]+)\.(jpg|webp)$/.exec(url)
  if (!match) return undefined
  const path = '/thumbs/' + match[1] + '.webp'
  return thumbnails.has('/public' + path) ? path : undefined
}
