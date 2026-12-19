import { readIdentity } from './avatars'
import type { User } from '@supabase/supabase-js'
import { supabase } from './supabase'
import type { Category, Product, ProductInput, Profile, Review, ReviewInput } from './types'

interface CatalogSnapshot {
  products: Product[]
  categories: Category[]
  reviews: Review[]
}

function ensureClient() {
  if (!supabase) throw new Error('Supabase is not configured')
  return supabase
}

declare global {
  interface Window {
    indigoCatalog?: Promise<Response | null>
  }
}

// On Vercel start the public read while the browser is downloading React.
// Consume it only once. A failed request or a retry uses the direct SDK path.
async function readTables() {
  const request = window.indigoCatalog
  delete window.indigoCatalog
  if (request) {
    try {
      const response = await request
      if (response?.ok) {
        const { categories, products, links, images, reviews } = await response.json()
        if ([categories, products, links, images, reviews].every(Array.isArray))
          return { categories, products, links, images, reviews } as Awaited<
            ReturnType<typeof readDirect>
          >
      }
    } catch {
      // The direct request also supports deployments without a server endpoint.
    }
  }
  return readDirect()
}

async function readDirect() {
  const client = ensureClient()
  const [
    categoriesResult,
    productsResult,
    productCategoriesResult,
    imagesResult,
    reviewsResult,
  ] = await Promise.all([
    client.from('categories').select('*').order('name'),
    client.from('products').select('*').order('created_at', { ascending: false }),
    client.from('product_categories').select('product_id, category_id'),
    client.from('product_images').select('*').order('sort_order'),
    client
      .from('reviews')
      .select('*, profiles(display_name,avatar_url)')
      .order('created_at', { ascending: false }),
  ])

  const firstError = [
    categoriesResult.error,
    productsResult.error,
    productCategoriesResult.error,
    imagesResult.error,
    reviewsResult.error,
  ].find(Boolean)
  if (firstError) throw firstError

  return {
    categories: categoriesResult.data ?? [],
    products: productsResult.data ?? [],
    links: productCategoriesResult.data ?? [],
    images: imagesResult.data ?? [],
    reviews: reviewsResult.data ?? [],
  }
}

export async function loadCatalog(): Promise<CatalogSnapshot> {
  const tables = await readTables()
  const categories: Category[] = tables.categories.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description ?? '',
    image: row.image_url ?? '',
  }))
  const categoryMap = new Map(categories.map((item) => [item.id, item]))

  const products: Product[] = tables.products.map((row) => {
    const productReviews = tables.reviews.filter((review) => review.product_id === row.id)
    const ratingTotal = productReviews.reduce((sum, review) => sum + review.rating, 0)
    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      price: Number(row.price),
      description: row.description,
      usageText: row.usage_text,
      images: tables.images
        .filter((image) => image.product_id === row.id)
        .map((image) => image.url),
      categories: tables.links
        .filter((item) => item.product_id === row.id)
        .map((item) => categoryMap.get(item.category_id))
        .filter((item): item is Category => Boolean(item)),
      tags: row.tags ?? [],
      specs: row.specs ?? [],
      inStock: row.in_stock,
      stockQuantity: row.stock_quantity,
      variants: row.variants ?? [],
      featured: row.featured,
      viewCount: row.view_count,
      likeCount: row.like_count ?? 0,
      reviewCount: productReviews.length,
      averageRating: productReviews.length ? ratingTotal / productReviews.length : 0,
    }
  })

  const reviews: Review[] = tables.reviews.map((row) => {
    const author = row.profiles
    const identity = readIdentity(
      author?.display_name ?? 'کاربر ایندیگو',
      author?.avatar_url,
    )
    return {
      id: row.id,
      type: row.type,
      productId: row.product_id,
      userId: row.user_id,
      reviewerName: identity.displayName,
      reviewerAvatar: identity.avatarUrl,
      rating: row.rating,
      comment: row.comment,
      createdAt: row.created_at,
      featured: row.featured,
    }
  })

  return { products, categories, reviews }
}

export async function getProfile(user: User): Promise<Profile> {
  const client = ensureClient()
  const { data, error } = await client
    .from('profiles')
    .select('id, display_name, avatar_url, role')
    .eq('id', user.id)
    .single()
  if (error) throw error
  return {
    id: data.id,
    ...readIdentity(data.display_name, data.avatar_url),
    email: user.email ?? '',
    role: data.role,
  }
}

export async function getLikes(userId: string): Promise<string[]> {
  const client = ensureClient()
  const { data, error } = await client
    .from('likes')
    .select('product_id')
    .eq('user_id', userId)
  if (error) throw error
  return (data ?? []).map((item) => item.product_id)
}

export async function syncLike(
  userId: string,
  productId: string,
  liked: boolean,
): Promise<void> {
  const client = ensureClient()
  const query = liked
    ? client.from('likes').insert({ user_id: userId, product_id: productId })
    : client.from('likes').delete().eq('user_id', userId).eq('product_id', productId)
  const { error } = await query
  if (error) throw error
}

export async function insertReview(
  userId: string,
  input: ReviewInput,
  id: string,
): Promise<void> {
  const client = ensureClient()
  const { error } = await client.from('reviews').insert({
    id,
    type: input.type,
    product_id: input.productId ?? null,
    user_id: userId,
    rating: input.rating,
    comment: input.comment.trim(),
  })
  if (error) throw error
}

export async function upsertProduct(
  input: ProductInput,
  previous?: Product,
): Promise<void> {
  const client = ensureClient()
  const { error } = await client.rpc('save_product', {
    item: {
      ...input,
      ...(previous
        ? {
            expectedQuantity: previous.stockQuantity,
            expectedVariants: previous.variants ?? [],
          }
        : {}),
      variants: input.variants ?? [],
    },
  })
  if (error) throw error
}

export async function removeProduct(productId: string): Promise<void> {
  const client = ensureClient()
  const { error } = await client
    .from('products')
    .delete()
    .eq('id', productId)
    .select('id')
    .single()
  if (error) throw error
}

export async function upsertCategory(category: Category): Promise<void> {
  const client = ensureClient()
  const { error } = await client.from('categories').upsert({
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    image_url: category.image,
  })
  if (error) throw error
}

export async function removeCategory(categoryId: string): Promise<void> {
  const client = ensureClient()
  const { error } = await client
    .from('categories')
    .delete()
    .eq('id', categoryId)
    .select('id')
    .single()
  if (error) throw error
}

export async function increaseProductView(productId: string): Promise<boolean> {
  const { data, error } = await ensureClient().rpc('record_product_view', {
    pid: productId,
  })
  if (error) throw error
  return data === true
}
