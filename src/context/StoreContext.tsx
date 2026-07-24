import {
  type PropsWithChildren,
  useEffect,
  useMemo,
  useState,
} from 'react'
import {
  demoCategories,
  demoProducts,
  demoProfile,
  demoReviews,
} from '../lib/demo-data'
import type { Product, Profile, Review } from '../lib/types'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import {
  getLikes,
  getProfile,
  increaseProductView,
  insertReview,
  loadCatalog,
  removeCategory,
  removeProduct,
  syncLike,
  upsertCategory,
  upsertProduct,
} from '../lib/supabase-repository'
import { StoreContext, type StoreContextValue } from './store-context'

function readLikes(): string[] {
  try {
    return JSON.parse(localStorage.getItem('indigo-likes') ?? '[]') as string[]
  } catch {
    return []
  }
}

export function StoreProvider({ children }: PropsWithChildren) {
  const [products, setProducts] = useState(demoProducts)
  const [categories, setCategories] = useState(demoCategories)
  const [reviews, setReviews] = useState(demoReviews)
  const [profile, setProfile] = useState<Profile | null>(
    isSupabaseConfigured ? null : demoProfile,
  )
  const [likedProductIds, setLikedProductIds] = useState<string[]>(readLikes)
  const [notice, setNotice] = useState<StoreContextValue['notice']>(null)
  const demoMode = !isSupabaseConfigured

  useEffect(() => {
    if (!supabase) return
    let active = true

    async function refresh(userId?: string) {
      try {
        const snapshot = await loadCatalog()
        if (!active) return
        setProducts(snapshot.products)
        setCategories(snapshot.categories)
        setReviews(snapshot.reviews)
        if (userId) setLikedProductIds(await getLikes(userId))
      } catch (error) {
        console.error('Unable to load the Indigo catalog', error)
      }
    }

    supabase.auth.getUser().then(async ({ data }) => {
      if (!active) return
      if (data.user) {
        setProfile(await getProfile(data.user))
        await refresh(data.user.id)
      } else {
        setProfile(null)
        await refresh()
      }
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      queueMicrotask(async () => {
        if (!active) return
        if (session?.user) {
          setProfile(await getProfile(session.user))
          await refresh(session.user.id)
        } else {
          setProfile(null)
          if (event === 'SIGNED_OUT') {
            setLikedProductIds([])
            localStorage.removeItem('indigo-likes')
          }
        }
      })
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const value = useMemo<StoreContextValue>(
    () => ({
      products,
      categories,
      reviews,
      profile,
      likedProductIds,
      notice,
      demoMode,
      toggleLike(productId) {
        const previous = likedProductIds
        const willLike = !previous.includes(productId)
        const next = willLike
          ? [...previous, productId]
          : previous.filter((id) => id !== productId)
        setLikedProductIds(next)
        localStorage.setItem('indigo-likes', JSON.stringify(next))

        if (profile && supabase) {
          void syncLike(profile.id, productId, willLike).catch(() => {
            setLikedProductIds(previous)
            localStorage.setItem('indigo-likes', JSON.stringify(previous))
            setNotice({
              type: 'error',
              message: 'پسندیده ذخیره نشد؛ اتصال اینترنت را بررسی و دوباره تلاش کن.',
            })
          })
        }
      },
      addReview(input) {
        const review: Review = {
          id: crypto.randomUUID(),
          type: input.type,
          productId: input.productId ?? null,
          userId: profile?.id ?? 'guest',
          reviewerName: profile?.displayName ?? 'مهمان ایندیگو',
          reviewerAvatar: profile?.displayName.slice(0, 1) ?? 'ا',
          rating: input.rating,
          comment: input.comment.trim(),
          createdAt: new Date().toISOString(),
          featured: false,
        }
        setReviews((current) => [review, ...current])
        if (profile && supabase) {
          void insertReview(profile.id, input)
        }
        return review
      },
      saveProduct(input) {
        const previous = input.id
          ? products.find((product) => product.id === input.id)
          : undefined
        const product: Product = {
          ...input,
          id: input.id ?? crypto.randomUUID(),
          viewCount: previous?.viewCount ?? 0,
          likeCount: previous?.likeCount ?? 0,
          reviewCount: previous?.reviewCount ?? 0,
          averageRating: previous?.averageRating ?? 0,
        }
        setProducts((current) => {
          const exists = current.some((item) => item.id === product.id)
          return exists
            ? current.map((item) => (item.id === product.id ? product : item))
            : [product, ...current]
        })
        if (supabase) void upsertProduct({ ...input, id: product.id })
        return product
      },
      deleteProduct(productId) {
        setProducts((current) =>
          current.filter((product) => product.id !== productId),
        )
        if (supabase) void removeProduct(productId)
      },
      saveCategory(category) {
        setCategories((current) => {
          const exists = current.some((item) => item.id === category.id)
          return exists
            ? current.map((item) => (item.id === category.id ? category : item))
            : [category, ...current]
        })
        if (supabase) void upsertCategory(category)
      },
      deleteCategory(categoryId) {
        setCategories((current) =>
          current.filter((category) => category.id !== categoryId),
        )
        if (supabase) void removeCategory(categoryId)
      },
      updateProfile(patch) {
        setProfile((current) => (current ? { ...current, ...patch } : current))
      },
      signOut() {
        if (supabase) void supabase.auth.signOut()
        setProfile(null)
      },
      signInDemo() {
        setProfile(demoProfile)
      },
      incrementView(productId) {
        setProducts((current) =>
          current.map((product) =>
            product.id === productId
              ? { ...product, viewCount: product.viewCount + 1 }
              : product,
          ),
        )
        if (supabase && profile) void increaseProductView(productId, profile.id)
      },
      dismissNotice() {
        setNotice(null)
      },
    }),
    [categories, likedProductIds, notice, products, profile, reviews, demoMode],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
