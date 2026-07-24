import type { User } from '@supabase/supabase-js'
import { supabase } from './supabase'
import type {
  Category,
  Product,
  ProductInput,
  Profile,
  Review,
  ReviewInput,
} from './types'

interface CatalogSnapshot {
  products: Product[]
  categories: Category[]
  reviews: Review[]
}

function ensureClient() {
  if (!supabase) throw new Error('Supabase is not configured')
  return supabase
}

export async function loadCatalog(): Promise<CatalogSnapshot> {
  const client = ensureClient()
  const [
    categoriesResult,
    productsResult,
    productCategoriesResult,
    imagesResult,
    reviewsResult,
    profilesResult,
  ] = await Promise.all([
    client.from('categories').select('*').order('name'),
    client.from('products').select('*').order('created_at', { ascending: false }),
    client.from('product_categories').select('product_id, category_id'),
    client.from('product_images').select('*').order('sort_order'),
    client.from('reviews').select('*').order('created_at', { ascending: false }),
    client.from('profiles').select('id, display_name, avatar_url'),
  ])

  const firstError = [
    categoriesResult.error,
    productsResult.error,
    productCategoriesResult.error,
    imagesResult.error,
    reviewsResult.error,
    profilesResult.error,
  ].find(Boolean)
  if (firstError) throw firstError

  const categories: Category[] = (categoriesResult.data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description ?? '',
    image: row.image_url ?? '',
  }))
  const categoryMap = new Map(categories.map((item) => [item.id, item]))
  const profileMap = new Map(
    (profilesResult.data ?? []).map((row) => [row.id, row]),
  )

  const products: Product[] = (productsResult.data ?? []).map((row) => {
    const productReviews = (reviewsResult.data ?? []).filter(
      (review) => review.product_id === row.id,
    )
    const ratingTotal = productReviews.reduce(
      (sum, review) => sum + review.rating,
      0,
    )
    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      price: Number(row.price),
      description: row.description,
      usageText: row.usage_text,
      images: (imagesResult.data ?? [])
        .filter((image) => image.product_id === row.id)
        .map((image) => image.url),
      categories: (productCategoriesResult.data ?? [])
        .filter((item) => item.product_id === row.id)
        .map((item) => categoryMap.get(item.category_id))
        .filter((item): item is Category => Boolean(item)),
      tags: row.tags ?? [],
      specs: row.specs ?? [],
      inStock: row.in_stock,
      stockQuantity: row.stock_quantity,
      featured: row.featured,
      viewCount: row.view_count,
      likeCount: row.like_count ?? 0,
      reviewCount: productReviews.length,
      averageRating: productReviews.length
        ? ratingTotal / productReviews.length
        : 0,
    }
  })

  const reviews: Review[] = (reviewsResult.data ?? []).map((row) => {
    const author = profileMap.get(row.user_id)
    return {
      id: row.id,
      type: row.type,
      productId: row.product_id,
      userId: row.user_id,
      reviewerName: author?.display_name ?? 'کاربر ایندیگو',
      reviewerAvatar:
        author?.avatar_url ?? author?.display_name?.slice(0, 1) ?? 'ا',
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
    displayName: data.display_name,
    email: user.email ?? '',
    avatarUrl: data.avatar_url ?? '',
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
    : client
        .from('likes')
        .delete()
        .eq('user_id', userId)
        .eq('product_id', productId)
  const { error } = await query
  if (error) throw error
}

export async function insertReview(
  userId: string,
  input: ReviewInput,
): Promise<void> {
  const client = ensureClient()
  const { error } = await client.from('reviews').insert({
    type: input.type,
    product_id: input.productId ?? null,
    user_id: userId,
    rating: input.rating,
    comment: input.comment.trim(),
  })
  if (error) throw error
}

export async function upsertProduct(input: ProductInput): Promise<void> {
  const client = ensureClient()
  const id = input.id ?? crypto.randomUUID()
  const { error } = await client.from('products').upsert({
    id,
    name: input.name,
    slug: input.slug,
    price: input.price,
    description: input.description,
    usage_text: input.usageText,
    specs: input.specs,
    tags: input.tags,
    in_stock: input.inStock,
    stock_quantity: input.stockQuantity,
    featured: input.featured,
  })
  if (error) throw error

  await Promise.all([
    client.from('product_categories').delete().eq('product_id', id),
    client.from('product_images').delete().eq('product_id', id),
  ])
  if (input.categories.length) {
    await client.from('product_categories').insert(
      input.categories.map((category) => ({
        product_id: id,
        category_id: category.id,
      })),
    )
  }
  if (input.images.length) {
    await client.from('product_images').insert(
      input.images.map((url, index) => ({
        product_id: id,
        url,
        sort_order: index,
      })),
    )
  }
}

export async function removeProduct(productId: string): Promise<void> {
  const client = ensureClient()
  const { error } = await client.from('products').delete().eq('id', productId)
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
  const { error } = await client.from('categories').delete().eq('id', categoryId)
  if (error) throw error
}

export async function increaseProductView(
  productId: string,
  userId: string,
): Promise<void> {
  const client = ensureClient()
  const { error } = await client
    .from('product_view_events')
    .insert({ product_id: productId, user_id: userId })
  if (error && error.code !== '23505') throw error
}
