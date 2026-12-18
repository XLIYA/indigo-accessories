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
  setReviews: React.Dispatch<React.SetStateAction<Review[]>>
  profile: Profile | null
  likedProductIds: string[]
  notice: StoreNotice | null
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>
  notify: (message: string, type?: StoreNotice['type']) => void
  ready: boolean
  demoMode: boolean
  toggleLike: (productId: string) => void
  addReview: (input: ReviewInput) => Promise<boolean>
  saveProduct: (input: ProductInput) => Promise<boolean>
  deleteProduct: (productId: string) => Promise<boolean>
  saveCategory: (category: Category) => Promise<boolean>
  deleteCategory: (categoryId: string) => Promise<boolean>
  updateProfile: (
    patch: Partial<Pick<Profile, 'displayName' | 'avatarUrl'>>,
  ) => Promise<boolean>
  signOut: () => Promise<boolean>
  signInDemo: () => void
  incrementView: (productId: string) => void
  dismissNotice: () => void
}

export const StoreContext = createContext<StoreContextValue | null>(null)
