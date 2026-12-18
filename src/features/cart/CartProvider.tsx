import { useEffect, useRef, useState, type PropsWithChildren } from 'react'
import { useStore } from '../../context/useStore'
import { supabase } from '../../lib/supabase'
import type { Line, Order } from '../../lib/types'
import { CartContext, type CartValue } from './useCart'
import { same, adjust, available, steps, sampleOrders } from './orders'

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
  const { profile, products, setProducts, notify, demoMode } = useStore()
  const [cart, setCart] = useState<Line[]>(() => read('indigo-cart', []))
  const [orders, setOrders] = useState<Order[]>(() =>
    demoMode ? read('indigo-orders', sampleOrders(products)) : [],
  )
  const [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(!!profile && !demoMode),
    [error, setError] = useState(false),
    [retry, setRetry] = useState(0)
  const lock = useRef(false)
  useEffect(() => {
    persist('indigo-cart', cart)
  }, [cart])
  useEffect(() => {
    if (demoMode) persist('indigo-orders', orders)
  }, [orders, demoMode])
  useEffect(() => {
    if (!profile || !supabase) return
    let active = true
    void supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (active) {
          setOrders(data ?? [])
          setError(!!error)
          setLoading(false)
        }
      })
    return () => {
      active = false
    }
  }, [retry, profile])
  const value: CartValue = {
    cart,
    orders: profile ? orders : [],
    loading,
    error,
    busy,
    reload() {
      setLoading(true)
      setRetry((i) => i + 1)
    },
    update(line) {
      setCart((rows) => [
        ...rows.filter((r) => !same(r, line)),
        ...(line.quantity > 0 ? [line] : []),
      ])
    },
    async checkout(info, id) {
      if (lock.current || loading || !cart.length || !profile) return false
      lock.current = true
      setBusy(true)
      try {
        const items = cart.map((l) => {
          const p = products.find((p) => p.id === l.id)
          if (!p || l.quantity < 1 || available(p, l.color) < l.quantity) throw Error()
          return { ...l, price: p.price, name: p.name, image: p.images[0] }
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
        setProducts((list) => adjust(list, order.items))
        setCart([])
        persist('indigo-cart', [])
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
