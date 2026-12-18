// This endpoint only reads public storefront fields. It never forwards cookies,
// authorization headers, filters or a visitor-provided URL to Supabase.
const queries = {
  categories: 'categories?select=id,name,slug,description,image_url&order=name.asc',
  products:
    'products?select=id,name,slug,price,description,usage_text,tags,specs,in_stock,stock_quantity,variants,featured,view_count,like_count&order=created_at.desc',
  links: 'product_categories?select=product_id,category_id',
  images: 'product_images?select=product_id,url&order=sort_order.asc',
  reviews:
    'reviews?select=id,type,product_id,user_id,rating,comment,created_at,featured,profiles(display_name,avatar_url)&order=created_at.desc',
}

export default async function catalog(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'GET') return res.status(405).end()
  const origin = process.env.VITE_SUPABASE_URL
  const apikey =
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY
  if (!origin || !apikey) return res.status(503).end()

  try {
    const signal = AbortSignal.timeout(6000)
    const tables = await Promise.all(
      Object.entries(queries).map(async ([name, query]) => {
        const response = await fetch(new URL('/rest/v1/' + query, origin), {
          headers: { apikey },
          signal,
          redirect: 'error',
        })
        if (!response.ok) throw Error('Catalog unavailable')
        return [name, await response.json()]
      }),
    )
    return res.status(200).json(Object.fromEntries(tables))
  } catch {
    return res.status(502).end()
  }
}
