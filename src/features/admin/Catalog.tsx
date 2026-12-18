import { Badge } from '../../components/ui/badge'
import { Card } from '../../components/ui/card'
import * as LayoutUI from '../../components/ui/layout'
import { CustomSelect } from '../../components/CustomSelect'
import { Confirm, Input, Button } from '../../components/ui/Controls'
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
      <LayoutUI.Box className="panel-tools">
        <Input
          placeholder="جست‌وجوی محصول…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <CustomSelect
          hideLabel
          label="دسته"
          value={cat}
          onChange={setCat}
          options={[
            { value: '', label: 'همه دسته‌ها' },
            ...categories.map((c) => ({ value: c.id, label: c.name })),
          ]}
        />
        {inventory && (
          <CustomSelect
            hideLabel
            label="وضعیت موجودی"
            value={availability}
            onChange={setAvailability}
            options={[
              { value: 'all', label: 'همه موجودی‌ها' },
              { value: 'low', label: 'رو به اتمام' },
              { value: 'empty', label: 'ناموجود' },
            ]}
          />
        )}
        {!inventory && (
          <Button className="button button-dark" onClick={() => setEditor('new')}>
            <Plus /> محصول جدید
          </Button>
        )}
      </LayoutUI.Box>
      {inventory && stock.ids.length > 0 && (
        <LayoutUI.Box className="panel-tools">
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
        </LayoutUI.Box>
      )}
      <Card className="paper">
        <Paged
          key={search + cat + availability}
          rows={rows}
          render={(p) =>
            inventory ? (
              <Inventory editor={stock} key={p.id} p={p} />
            ) : (
              <Card as="article" key={p.id} className="record">
                <LayoutUI.Image src={p.images[0]} alt="" />
                <LayoutUI.Box>
                  <Link to={'/product/' + p.slug}>
                    <LayoutUI.Inline as="b">{p.name}</LayoutUI.Inline>
                  </Link>
                  <LayoutUI.Inline as="small">
                    {p.categories.map((c) => c.name).join('، ')} ·{' '}
                    {formatNumber(p.viewCount)} بازدید · {formatNumber(p.likeCount)} پسند
                  </LayoutUI.Inline>
                </LayoutUI.Box>
                <LayoutUI.Text>{formatPrice(p.price)}</LayoutUI.Text>
                <Badge className={'chip ' + (p.inStock ? 'delivered' : 'cancelled')}>
                  {p.inStock ? 'موجود' : 'ناموجود'}
                </Badge>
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
              </Card>
            )
          }
        />
      </Card>
      {editor && (
        <ProductEditor
          product={editor === 'new' ? undefined : editor}
          onDone={() => setEditor(null)}
        />
      )}
    </>
  )
}
