import { Button, Label, Input } from '../../components/ui/Controls'
import type { useInventory } from './useInventory'
import { Pencil } from 'lucide-react'
import { formatPrice, formatNumber } from '../../lib/format'
import type { Product } from '../../lib/types'

export function Inventory({
  p,
  editor,
}: {
  p: Product
  editor: ReturnType<typeof useInventory>
}) {
  const { busy, drafts, edit, remove, save } = editor
  const draft = drafts[p.id]
  const variants = p.variants ?? []
  if (!draft)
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
        <Button disabled={busy} aria-label={'ویرایش ' + p.name} onClick={() => edit(p)}>
          <Pencil />
        </Button>
      </article>
    )
  return (
    <form
      className="record"
      onSubmit={(e) => {
        e.preventDefault()
        void save([p.id])
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') remove(p.id)
      }}
    >
      <b>{p.name}</b>
      {[
        { name: 'price', title: 'تومان', value: p.price },
        ...(variants.length
          ? variants.map((v, i) => ({ name: 'q' + i, title: v.name, value: v.quantity }))
          : [{ name: 'q', title: 'تعداد', value: p.stockQuantity }]),
      ].map((field) => (
        <Label key={field.name}>
          {field.title}
          <Input
            name={field.name}
            pattern="[0-9۰-۹٠-٩]+"
            maxLength={field.name === 'price' ? 12 : 6}
            inputMode="numeric"
            required
            disabled={busy}
            value={draft.fields[field.name] ?? String(field.value)}
            onChange={(e) => edit(p, field.name, e.target.value)}
          />
        </Label>
      ))}
      <Button className="button button-dark" disabled={busy}>
        ذخیره
      </Button>
      <Button disabled={busy} type="button" onClick={() => remove(p.id)}>
        انصراف
      </Button>
    </form>
  )
}
