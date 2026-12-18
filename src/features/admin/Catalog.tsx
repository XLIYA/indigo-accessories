import { Confirm, Input, SelectField, Button } from '../../components/ui/Controls'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useStore } from '../../context/useStore'
import { useCart } from '../cart/useCart'
import { formatPrice, formatNumber } from '../../lib/format'
import { searchProducts } from '../../lib/search'
import type { Product } from '../../lib/types'
import { ProductEditor } from './ProductEditor'
import { Paged } from './Paged'
import { Inventory } from './Inventory'
import { useInventory } from './useInventory'
export function Catalog({ inventory }: { inventory: boolean }) {
  const { products, categories, deleteProduct } = useStore(),
    { orders } = useCart()
  const [params] = useSearchParams(),
    [q, setQ] = useState(params.get('q') ?? ''),
    [cat, setCat] = useState(''),
    [editor, setEditor] = useState<Product | 'new' | null>(null)
  const stock = useInventory(),
    [availability, setAvailability] = useState('all')
  const search = useDebouncedValue(q)
  const rows = searchProducts(products, search)
    .filter((p) => !cat || p.categories.some((c) => c.id === cat))
    .filter(
      (p) =>
        availability === 'all' ||
        (availability === 'low' ? p.stockQuantity > 0 && p.stockQuantity <= 5 : !p.inStock),
    )
  return (
    <>
      <div className="panel-tools">
        <Input
          placeholder="جست‌وجوی محصول…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <SelectField value={cat} aria-label="دسته" onChange={(e) => setCat(e.target.value)}>
          <option value="">همه دسته‌ها</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </SelectField>
        {inventory && (
          <SelectField
            aria-label="وضعیت موجودی"
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
          >
            <option value="all">همه موجودی‌ها</option>
            <option value="low">رو به اتمام</option>
            <option value="empty">ناموجود</option>
          </SelectField>
        )}
        {!inventory && (
          <Button className="button button-dark" onClick={() => setEditor('new')}>
            <Plus /> محصول جدید
          </Button>
        )}
      </div>
      {inventory && stock.ids.length > 0 && (
        <div className="panel-tools">
          <Button
            className="button button-dark"
            pending={stock.busy}
            onClick={() => void stock.save()}
          >
            ذخیرهٔ همه ({formatNumber(stock.ids.length)})
          </Button>
          <Confirm
            title="تغییرات ذخیره‌نشده کنار گذاشته شود؟"
            onAccept={stock.reset}
            trigger={<Button disabled={stock.busy}>انصراف از همه</Button>}
          />
        </div>
      )}
      <div className="paper">
        <Paged
          key={search + cat + availability}
          rows={rows}
          render={(p) =>
            inventory ? (
              <Inventory editor={stock} key={p.id} p={p} />
            ) : (
              <article key={p.id} className="record">
                <img src={p.images[0]} alt="" />
                <div>
                  <Link to={'/product/' + p.slug}>
                    <b>{p.name}</b>
                  </Link>
                  <small>
                    {p.categories.map((c) => c.name).join('، ')} ·{' '}
                    {formatNumber(p.viewCount)} بازدید · {formatNumber(p.likeCount)} پسند
                  </small>
                </div>
                <span>{formatPrice(p.price)}</span>
                <span className={'chip ' + (p.inStock ? 'delivered' : 'cancelled')}>
                  {p.inStock ? 'موجود' : 'ناموجود'}
                </span>
                <Button aria-label={'ویرایش ' + p.name} onClick={() => setEditor(p)}>
                  <Pencil />
                </Button>
                <Confirm
                  title={'«' + p.name + '» و نظرهای آن حذف شوند؟'}
                  onAccept={() => void deleteProduct(p.id)}
                  trigger={
                    <Button
                      aria-label={'حذف ' + p.name}
                      disabled={orders.some(
                        (o) =>
                          !o.id.startsWith('sample-') &&
                          ['pending', 'processing'].includes(o.status) &&
                          o.items.some((i) => i.id === p.id),
                      )}
                    >
                      <Trash2 />
                    </Button>
                  }
                />
              </article>
            )
          }
        />
      </div>
      {editor && (
        <ProductEditor
          product={editor === 'new' ? undefined : editor}
          onDone={() => setEditor(null)}
        />
      )}
    </>
  )
}
