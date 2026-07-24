import { createContext } from 'react'
import type {
  Category,
  Product,
  ProductInput,
  Profile,
  Review,
  ReviewInput,
} from '../lib/types'

export interface StoreNotice {
  type: 'success' | 'error'
  message: string
}

export interface StoreContextValue {
  products: Product[]
  categories: Category[]
  reviews: Review[]
  profile: Profile | null
  likedProductIds: string[]
  notice: StoreNotice | null
  demoMode: boolean
  toggleLike: (productId: string) => void
  addReview: (input: ReviewInput) => Review
  saveProduct: (input: ProductInput) => Product
  deleteProduct: (productId: string) => void
  saveCategory: (category: Category) => void
  deleteCategory: (categoryId: string) => void
  updateProfile: (patch: Partial<Profile>) => void
  signOut: () => void
  signInDemo: () => void
  incrementView: (productId: string) => void
  dismissNotice: () => void
}

export const StoreContext = createContext<StoreContextValue | null>(null)
