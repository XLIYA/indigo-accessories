import { useState, useRef, useEffect } from 'react'
import type { Product } from '../../lib/types'
import { useStore } from '../../context/useStore'
import { digits } from '../cart/orders'
import { formatNumber } from '../../lib/format'
type Draft = { original: Product; fields: Record<string, string> }
export function parseInventory({ original: p, fields }: Draft) {
  const num = (key: string, initial: number, maximum: number) => {
    const raw = digits(fields[key] ?? String(initial))
    if (!/^\d+$/.test(raw) || Number(raw) > maximum || (!Number(raw) && key === 'price'))
      throw Error()
    return Number(raw)
  }
  const variants = (p.variants ?? []).map((v, i) => ({
    ...v,
    quantity: num('q' + i, v.quantity, 999999),
  }))
  const stockQuantity = variants.length
    ? variants.reduce((n, v) => n + v.quantity, 0)
    : num('q', p.stockQuantity, 999999)
  return {
    ...p,
    price: num('price', p.price, 999999999999),
    variants,
    stockQuantity,
    inStock: stockQuantity > 0,
  }
}
export function useInventory() {
  const { saveProduct, products, notify } = useStore()
  const [drafts, set] = useState<Record<string, Draft>>({}),
    [busy, setBusy] = useState(false),
    lock = useRef(false)
  const ids = Object.keys(drafts)
  useEffect(() => {
    if (!ids.length) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [ids.length])
  function remove(id: string) {
    set((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    })
  }
  function edit(p: Product, key?: string, value = '') {
    set((prev) => {
      const old = prev[p.id] ?? { original: p, fields: {} }
      return {
        ...prev,
        [p.id]: key ? { ...old, fields: { ...old.fields, [key]: value } } : old,
      }
    })
  }
  async function save(keys = ids) {
    if (lock.current) return
    lock.current = true
    setBusy(true)
    let failed = 0
    try {
      for (const id of keys) {
        const draft = drafts[id]
        try {
          const p = products.find((item) => item.id === id)
          if (
            !p ||
            p.price !== draft.original.price ||
            p.stockQuantity !== draft.original.stockQuantity ||
            JSON.stringify(p.variants) !== JSON.stringify(draft.original.variants)
          )
            throw Error()
          const updated = parseInventory({ ...draft, original: p })
          const unchanged =
            p.price === updated.price &&
            p.stockQuantity === updated.stockQuantity &&
            JSON.stringify(p.variants ?? []) === JSON.stringify(updated.variants)
          if (unchanged || (await saveProduct(updated))) remove(id)
          else failed++
        } catch {
          failed++
        }
      }
      if (failed)
        notify(
          formatNumber(failed) + ' ردیف ذخیره نشد. قیمت، تعداد و موجودی فعلی را بررسی کن.',
        )
      else notify('موجودی و قیمت‌ها ذخیره شد.', 'success')
    } finally {
      lock.current = false
      setBusy(false)
    }
  }
  return { ids, drafts, edit, remove, save, busy, reset: () => set({}) }
}
