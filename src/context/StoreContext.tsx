import * as LayoutUI from '../components/ui/layout'
import { Button } from '../components/ui/Controls'
import { type PropsWithChildren, useEffect, useRef, useState } from 'react'
import { demoCategories, previewProducts, demoProfile, demoReviews } from '../lib/demo-data'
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

const demoMode = !isSupabaseConfigured
function local<T>(key: string, fallback: T): T {
  if (!demoMode) return fallback
  try {
    return JSON.parse(sessionStorage.getItem('indigo:' + key) ?? 'null') ?? fallback
  } catch {
    return fallback
  }
}
function readLikes(): string[] {
  try {
    const ids = JSON.parse(localStorage.getItem('indigo-likes') ?? '[]')
    return Array.isArray(ids) ? ids.filter((i) => typeof i === 'string') : []
  } catch {
    return []
  }
}
export function StoreProvider({ children }: PropsWithChildren) {
  const [products, setProducts] = useState<Product[]>(() =>
    local('products', demoMode ? previewProducts : []),
  )
  const [categories, setCategories] = useState(() =>
    local('categories', demoMode ? demoCategories : []),
  )
  const [reviews, setReviews] = useState<Review[]>(() =>
    local('reviews', demoMode ? demoReviews : []),
  )
  const [profile, setProfile] = useState<Profile | null>(() =>
    demoMode && !local('signedOut', false) ? local('profile', demoProfile) : null,
  )
  const [likedProductIds, setLikedProductIds] = useState<string[]>(readLikes)
  const [notice, setNotice] = useState<StoreContextValue['notice']>(null)
  const [ready, setReady] = useState(demoMode)
  const [failed, setFailed] = useState(false)
  const [retry, setRetry] = useState(0)
  const pending = useRef(new Set<string>())
  const viewed = useRef(new Set<string>())
  useEffect(() => {
    if (!demoMode) return
    try {
      Object.entries({
        products,
        categories,
        reviews,
        profile,
        signedOut: !profile,
      }).forEach(([k, v]) => sessionStorage.setItem('indigo:' + k, JSON.stringify(v)))
    } catch {
      /* Preview stays in memory if storage is full. */
    }
  }, [products, categories, reviews, profile])
  useEffect(() => {
    if (!supabase) return
    let active = true,
      version = 0,
      previous: string | undefined
    let populated = false
    const snapshot = loadCatalog().then(
      (data) => ({ data }),
      () => ({ data: null }),
    )
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      const user = session?.user
      const key = user?.id ?? 'guest'
      if (previous === key && event !== 'USER_UPDATED') return
      previous = key
      const request = ++version
      queueMicrotask(async () => {
        if (!active || version !== request) return
        setReady(false)
        try {
          const [catalog, account, likes] = await Promise.all([
            snapshot,
            user ? getProfile(user) : null,
            user ? getLikes(user.id) : readLikes(),
          ])
          if (!active || version !== request) return
          if (!catalog.data) throw Error()
          if (!populated) {
            populated = true
            setProducts(catalog.data.products)
            setReviews(catalog.data.reviews)
            setCategories(catalog.data.categories)
          }
          setProfile(account)
          setLikedProductIds(likes)
          setReady(true)
        } catch {
          if (active && version === request) setFailed(true)
        }
      })
    })
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [retry])
  function notify(message: string, type: 'error' | 'success' = 'error') {
    setNotice({ message, type })
  }
  async function save(task: () => Promise<void>) {
    try {
      await task()
      return true
    } catch (error) {
      const code = (error as { code?: string })?.code
      notify(
        code === 'P1002'
          ? 'موجودی تغییر کرده. صفحه را تازه کن.'
          : code === 'P1001'
            ? 'این کالا در سفارش باز است. ابتدا وضعیت سفارش را مشخص کن.'
            : code === '23505'
              ? 'نام یا شناسه تکراری است.'
              : code === '23503'
                ? 'این دسته هنوز محصول دارد.'
                : 'ذخیره نشد. اتصال را بررسی و دوباره تلاش کن.',
      )
      return false
    }
  }
  const value: StoreContextValue = {
    products,
    setProducts,
    categories,
    reviews,
    setReviews,
    profile,
    likedProductIds,
    notice,
    demoMode,
    ready,
    notify,
    toggleLike(id) {
      if (pending.current.has(id)) return
      const liked = !likedProductIds.includes(id)
      if (liked && likedProductIds.length >= 100)
        return notify('حداکثر ۱۰۰ محصول را می‌توانی به پسندیده‌ها اضافه کنی.')
      function apply(add: boolean) {
        setLikedProductIds((ids) =>
          add ? [...new Set([...ids, id])] : ids.filter((i) => i !== id),
        )
        setProducts((list) =>
          list.map((p) =>
            p.id === id
              ? { ...p, likeCount: Math.max(0, p.likeCount + (add ? 1 : -1)) }
              : p,
          ),
        )
      }
      apply(liked)
      if (profile && supabase) {
        pending.current.add(id)
        void syncLike(profile.id, id, liked)
          .catch(() => {
            apply(!liked)
            notify('پسندیده ذخیره نشد. دوباره تلاش کن.')
          })
          .finally(() => pending.current.delete(id))
      } else {
        localStorage.setItem(
          'indigo-likes',
          JSON.stringify(
            liked ? [...likedProductIds, id] : likedProductIds.filter((i) => i !== id),
          ),
        )
      }
    },
    addReview(input) {
      return save(async () => {
        if (!profile) throw Error()
        const id = crypto.randomUUID()
        if (supabase) await insertReview(profile.id, input, id)
        const review: Review = {
          ...input,
          id,
          productId: input.productId ?? null,
          userId: profile.id,
          reviewerName: profile.displayName,
          reviewerAvatar: profile.avatarUrl || profile.displayName[0],
          createdAt: new Date().toISOString(),
          featured: false,
        }
        setReviews((list) => [review, ...list])
        setProducts((list) =>
          list.map((p) =>
            p.id === input.productId
              ? {
                  ...p,
                  averageRating:
                    (p.averageRating * p.reviewCount + input.rating) / (p.reviewCount + 1),
                  reviewCount: p.reviewCount + 1,
                }
              : p,
          ),
        )
      })
    },
    saveProduct(input) {
      return save(async () => {
        const p = {
          ...input,
          id: input.id ?? crypto.randomUUID(),
          inStock: input.inStock && input.stockQuantity > 0,
        }
        if (products.some((item) => item.slug === p.slug && item.id !== p.id))
          throw { code: '23505' }
        if (supabase)
          await upsertProduct(
            p,
            products.find((item) => item.id === p.id),
          )
        setProducts((list) =>
          list.some((i) => i.id === p.id)
            ? list.map((i) => (i.id === p.id ? { ...i, ...p } : i))
            : [
                { ...p, reviewCount: 0, likeCount: 0, viewCount: 0, averageRating: 0 },
                ...list,
              ],
        )
      })
    },
    deleteProduct(id) {
      return save(async () => {
        if (supabase) await removeProduct(id)
        setProducts((list) => list.filter((p) => p.id !== id))
        setLikedProductIds((ids) => ids.filter((i) => i !== id))
        setReviews((list) => list.filter((r) => r.productId !== id))
      })
    },
    saveCategory(category) {
      return save(async () => {
        if (
          categories.some(
            (c) =>
              c.id !== category.id &&
              (c.slug === category.slug || c.name === category.name),
          )
        )
          throw { code: '23505' }
        if (supabase) await upsertCategory(category)
        setCategories((list) => [category, ...list.filter((c) => c.id !== category.id)])
        setProducts((list) =>
          list.map((p) => ({
            ...p,
            categories: p.categories.map((c) => (c.id === category.id ? category : c)),
          })),
        )
      })
    },
    deleteCategory(id) {
      return save(async () => {
        if (products.some((p) => p.categories.some((c) => c.id === id)))
          throw { code: '23503' }
        if (supabase) await removeCategory(id)
        setCategories((list) => list.filter((c) => c.id !== id))
      })
    },
    updateProfile(patch) {
      return save(async () => {
        if (!profile) throw Error()
        if (supabase) {
          const { error } = await supabase
            .from('profiles')
            .update({ display_name: patch.displayName, avatar_url: patch.avatarUrl })
            .eq('id', profile.id)
            .select('id')
            .single()
          if (error) throw error
        }
        setProfile({ ...profile, ...patch })
        setReviews((list) =>
          list.map((r) =>
            r.userId === profile.id
              ? {
                  ...r,
                  reviewerName: patch.displayName ?? r.reviewerName,
                  reviewerAvatar: patch.avatarUrl ?? r.reviewerAvatar,
                }
              : r,
          ),
        )
      })
    },
    signOut() {
      return save(async () => {
        if (supabase) {
          const { error } = await supabase.auth.signOut({ scope: 'local' })
          if (error) throw error
        }
        setProfile(null)
        setLikedProductIds(readLikes())
      })
    },
    signInDemo() {
      if (demoMode) setProfile(demoProfile)
    },
    incrementView(id) {
      const key = [profile?.id, id, new Date().toISOString().slice(0, 10)].join(':')
      if (viewed.current.has(key) || (!profile && supabase)) return
      viewed.current.add(key)
      const increment = () =>
        setProducts((list) =>
          list.map((p) => (p.id === id ? { ...p, viewCount: p.viewCount + 1 } : p)),
        )
      if (profile && supabase)
        void increaseProductView(id)
          .then((added) => {
            if (added) increment()
          })
          .catch(() => viewed.current.delete(key))
      else increment()
    },
    dismissNotice() {
      setNotice(null)
    },
  }
  if (failed)
    return (
      <LayoutUI.Box className="not-found shell">
        <LayoutUI.Heading as="h1">فروشگاه در دسترس نیست</LayoutUI.Heading>
        <Button
          className="button button-dark"
          onClick={() => {
            setFailed(false)
            setRetry((i) => i + 1)
          }}
        >
          تلاش دوباره
        </Button>
      </LayoutUI.Box>
    )
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
