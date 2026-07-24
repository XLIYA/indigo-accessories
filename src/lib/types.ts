export type AppRole = 'user' | 'admin'
export type ReviewType = 'product' | 'service'

export interface Category {
  id: string
  name: string
  slug: string
  description: string
  image: string
}

export interface ProductSpec {
  key: string
  value: string
}

export interface Product {
  id: string
  name: string
  slug: string
  price: number
  description: string
  usageText: string
  images: string[]
  categories: Category[]
  tags: string[]
  specs: ProductSpec[]
  inStock: boolean
  stockQuantity: number
  featured: boolean
  viewCount: number
  likeCount: number
  reviewCount: number
  averageRating: number
}

export interface Review {
  id: string
  type: ReviewType
  productId: string | null
  userId: string
  reviewerName: string
  reviewerAvatar: string
  rating: number
  comment: string
  createdAt: string
  featured: boolean
}

export interface Profile {
  id: string
  displayName: string
  email: string
  avatarUrl: string
  role: AppRole
}

export interface ProductFilters {
  query?: string
  category?: string
  availability?: 'all' | 'in-stock' | 'out-of-stock'
  sort?: 'featured' | 'newest' | 'price-asc' | 'price-desc'
}

export interface ReviewInput {
  type: ReviewType
  productId?: string | null
  rating: number
  comment: string
}

export type ProductInput = Omit<
  Product,
  'id' | 'viewCount' | 'likeCount' | 'reviewCount' | 'averageRating'
> & {
  id?: string
}

export interface DashboardMetrics {
  products: number
  categories: number
  outOfStock: number
  totalViews: number
}
