import { useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { basket, type RootState } from '../../store/shopping'
import { useEffect, useRef, useState, type PropsWithChildren } from 'react'
import { useStore } from '../../context/useStore'
import { supabase } from '../../lib/supabase'
import type { Line, Order } from '../../lib/types'
import { CartContext, type CartValue, type Draft } from './useCart'
import { adjust, available, steps, sampleOrders } from './orders'

function read<T>(key: string, initial: T): T {
  try {
    const stored = JSON.parse(sessionStorage.getItem(key) ?? 'null')
    if (Array.isArray(stored)) return stored as T
  } catch {
    return initial
  }
  return initial
}
function persist(key: string, rows: Line[] | Order[]) {
  try {
    if (rows.length) sessionStorage.setItem(key, JSON.stringify(rows))
    else sessionStorage.removeItem(key)
  } catch {
    // When storage is disabled the cart still works in memory.
  }
}

export function CartProvider({ children }: PropsWithChildren) {
  const { profile, products, setProducts, notify, demoMode, ready } = useStore()
  const [draft, setDraft] = useState<Draft | null>(null)
  const dispatch = useDispatch()
  const {
    items: cart,
    compare,
    recent,
    settled,
  } = useSelector((s: RootState) => s.shopping)
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  const { pathname } = useLocation()
  const needsOrders = /^\/(orders|admin|payment|checkout)(\/|$)/.test(pathname)
  const queryClient = useQueryClient()
  const queryKey = ['orders', demoMode ? 'demo' : profile?.id] as const
  const {
    data: orders = [],
    isLoading: loading,
    isError: error,
    refetch,
  } = useQuery<Order[]>({
    queryKey,
    enabled: needsOrders && !!profile && !demoMode,
    gcTime: demoMode ? Infinity : 0,
    initialData: demoMode ? () => read('indigo-orders', sampleOrders(products)) : undefined,
    queryFn: async () => {
      if (!supabase) return []
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })
      if (error) throw error
      return data ?? []
    },
  })
  function setOrders(update: (rows: Order[]) => Order[]) {
    const next = queryClient.setQueryData<Order[]>(queryKey, (rows) => update(rows ?? []))
    if (demoMode && next) persist('indigo-orders', next)
  }
  useEffect(() => {
    if (ready && !busy) dispatch(basket.sync(products))
  }, [dispatch, ready, products, busy])
  const value: CartValue = {
    draft,
    setDraft,
    cart,
    compare,
    recent,
    clear: () => dispatch(basket.clear()),
    toggleCompare(id) {
      if (compare.length >= 3 && !compare.includes(id))
        return notify('حداکثر سه محصول را می‌توانی مقایسه کنی.')
      dispatch(basket.toggleCompare(id))
    },
    orders: profile ? orders : [],
    loading,
    error,
    busy,
    reload() {
      void refetch()
    },
    update(line) {
      const p = products.find((p) => p.id === line.id)
      dispatch(
        basket.update({ line, max: p ? available(p, line.color) : 0, now: Date.now() }),
      )
    },
    async checkout(info, id) {
      if (lock.current || error || loading || !cart.length || !profile) return false
      lock.current = true
      setBusy(true)
      try {
        const items = cart.map((l) => {
          const p = products.find((p) => p.id === l.id)
          if (!p || l.quantity < 1 || available(p, l.color) < l.quantity) throw Error()
          return {
            id: l.id,
            quantity: l.quantity,
            color: l.color,
            price: p.price,
            name: p.name,
            image: p.images[0],
          }
        })
        const at = new Date().toISOString()
        const status = info.payment === 'failed' ? 'cancelled' : 'pending'
        let order: Order = {
          ...info,
          id,
          user_id: profile.id,
          items,
          created_at: at,
          status,
          total: items.reduce((a, l) => a + l.quantity * l.price, 0),
          history: [{ status, at }],
        }
        if (supabase) {
          const { data, error } = await supabase
            .rpc('place_order', { payload: order })
            .single<Order>()
          if (error) throw error
          order = data
        }

        setOrders((rows) => [order, ...rows.filter((o) => o.id !== id)])
        if (order.payment === 'failed') {
          notify('پرداخت ناموفق بود. سبد خریدت حفظ شد.')
          return true
        }
        if (!settled.includes(order.id)) setProducts((list) => adjust(list, order.items))
        dispatch(basket.settle(order))
        notify('سفارش نمایشی ثبت شد.', 'success')
        return true
      } catch {
        notify('سفارش تأیید نشد. قیمت، موجودی و اتصال را بررسی کن.')
        return false
      } finally {
        setBusy(false)
        lock.current = false
      }
    },
    async change(order, status) {
      if (
        lock.current ||
        profile?.role !== 'admin' ||
        !steps[order.status].includes(status)
      )
        return
      lock.current = true
      setBusy(true)
      try {
        let next = {
          ...order,
          status,
          history: [...order.history, { at: new Date().toISOString(), status }],
        }
        if (supabase) {
          const { data, error } = await supabase
            .rpc('change_status', { oid: order.id, next_status: status })
            .single<Order>()
          if (error) throw error
          next = data
        }
        if (status === 'cancelled' && !order.id.startsWith('sample-'))
          setProducts((list) => adjust(list, order.items, true))
        setOrders((rows) => rows.map((r) => (r.id === order.id ? next : r)))
        notify('وضعیت سفارش به‌روز شد.', 'success')
      } catch {
        notify('وضعیت سفارش تغییر نکرد. دوباره تلاش کن.')
      } finally {
        setBusy(false)
        lock.current = false
      }
    },
  }
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
