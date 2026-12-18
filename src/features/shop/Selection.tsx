import * as LayoutUI from '../../components/ui/layout'
import { Link } from 'react-router-dom'
import { useCart } from '../cart/useCart'
import { useStore } from '../../context/useStore'
import { Button, Sheet } from '../../components/ui/Controls'
import { ShoppingBag, Trash2 } from 'lucide-react'
import { formatNumber, formatPrice } from '../../lib/format'
import { thumbnail } from '../../lib/thumbnail'
export function QuickCart() {
  const { cart, update } = useCart(),
    { products } = useStore()
  const total = cart.reduce(
    (n, l) => n + l.quantity * (products.find((p) => p.id === l.id)?.price ?? 0),
    0,
  )
  const count = cart.reduce((n, l) => n + l.quantity, 0)
  return (
    <Sheet
      title={'سبد خرید · ' + formatNumber(count)}
      side
      trigger={
        <Button
          type="button"
          className="icon-button has-count bag-link"
          aria-label={'سبد خرید، ' + formatNumber(count) + ' محصول'}
        >
          <ShoppingBag />
          {count > 0 && (
            <LayoutUI.Text className="action-count">{formatNumber(count)}</LayoutUI.Text>
          )}
        </Button>
      }
    >
      {cart.map((l) => {
        const p = products.find((p) => p.id === l.id)
        return (
          p && (
            <LayoutUI.Box className="compact-line" key={l.id + l.color}>
              <LayoutUI.Image src={thumbnail(p.images[0]) || p.images[0]} alt="" />
              <LayoutUI.Box>
                <Link to={'/product/' + p.slug}>
                  {p.name} {l.color}
                </Link>
                <LayoutUI.Inline as="small">
                  {formatNumber(l.quantity)} عدد · {formatPrice(p.price * l.quantity)}
                </LayoutUI.Inline>
              </LayoutUI.Box>
              <Button
                className="round-tool"
                aria-label={'حذف ' + p.name}
                onClick={() => update({ ...l, quantity: 0 })}
              >
                <Trash2 />
              </Button>
            </LayoutUI.Box>
          )
        )
      })}
      {count ? (
        <>
          <LayoutUI.Box className="spread stat">
            جمع کل <LayoutUI.Inline as="strong">{formatPrice(total)}</LayoutUI.Inline>
          </LayoutUI.Box>
          <Link className="button button-dark" to="/cart">
            مشاهده سبد و ادامه خرید
          </Link>
        </>
      ) : (
        <>
          <LayoutUI.Paragraph>سبدت خالیه.</LayoutUI.Paragraph>
          <Link className="button button-dark" to="/shop">
            انتخاب محصول
          </Link>
        </>
      )}
    </Sheet>
  )
}
export function CompareDock() {
  const { compare } = useCart()
  if (!compare.length) return null
  return (
    <Link className="compare-dock" to="/compare">
      مقایسه · {formatNumber(compare.length)} از ۳
    </Link>
  )
}
