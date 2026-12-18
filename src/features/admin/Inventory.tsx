import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { useStore } from '../../context/useStore'
import { digits } from '../cart/orders'
import { formatPrice, formatNumber } from '../../lib/format'
import type { Product } from '../../lib/types'
export function Inventory({ p }: { p: Product }) {
  const { saveProduct } = useStore()
  const [busy, setBusy] = useState(false),
    [editing, setEditing] = useState(false)
  const variants = p.variants ?? []
  if (!editing)
    return (
      <article className="record">
        <img src={p.images[0]} alt="" />
        <div>
          <b>{p.name}</b>
          <small>
            {variants.map((v) => v.name + ' ' + formatNumber(v.quantity)).join(' · ')}
          </small>
        </div>
        <span>{formatPrice(p.price)}</span>
        <span className={'chip ' + (p.stockQuantity <= 5 ? 'pending' : 'delivered')}>
          {formatNumber(p.stockQuantity)} عدد
        </span>
        <button aria-label={'ویرایش ' + p.name} onClick={() => setEditing(true)}>
          <Pencil />
        </button>
      </article>
    )
  return (
    <form
      className="record"
      onSubmit={async (e) => {
        e.preventDefault()
        const f = new FormData(e.currentTarget)
        const num = (key: string) => Number(digits(String(f.get(key))))
        const colors = variants.map((v, i) => ({ ...v, quantity: num('q' + i) }))
        const stockQuantity = colors.length
          ? colors.reduce((n, v) => n + v.quantity, 0)
          : num('q')
        setBusy(true)
        if (
          await saveProduct({
            ...p,
            price: num('price'),
            stockQuantity,
            inStock: stockQuantity > 0,
            variants: colors,
          })
        )
          setEditing(false)
        setBusy(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setEditing(false)
      }}
    >
      <b>{p.name}</b>
      {[
        { name: 'price', title: 'تومان', value: p.price },
        ...(variants.length
          ? variants.map((v, i) => ({ name: 'q' + i, title: v.name, value: v.quantity }))
          : [{ name: 'q', title: 'تعداد', value: p.stockQuantity }]),
      ].map((field) => (
        <label key={field.name}>
          {field.title}
          <input
            name={field.name}
            pattern="[0-9۰-۹٠-٩]+"
            maxLength={field.name === 'price' ? 12 : 6}
            inputMode="numeric"
            required
            defaultValue={field.value}
          />
        </label>
      ))}
      <button className="button button-dark" disabled={busy}>
        ذخیره
      </button>
      <button type="button" onClick={() => setEditing(false)}>
        انصراف
      </button>
    </form>
  )
}
