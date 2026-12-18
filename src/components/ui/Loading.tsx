import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { Skeleton } from './skeleton'
import { Card, CardContent, CardHeader } from './card'

function repeat(n: number, render: (i: number) => ReactNode) {
  return Array.from({ length: n }, (_, i) => render(i))
}
function Lines({ count = 2 }: { count?: number }) {
  return (
    <div className="sk-lines">
      {repeat(count, (i) => (
        <Skeleton key={i} />
      ))}
    </div>
  )
}
function Loading({
  children,
  kind,
  className = '',
}: {
  children: ReactNode
  kind: string
  className?: string
}) {
  return (
    <div
      className={'sk-loading ' + className}
      role="status"
      aria-label="در حال بارگذاری"
      data-loading={kind}
      aria-busy="true"
    >
      {children}
    </div>
  )
}
function ProductGrid() {
  return (
    <div className="product-grid shop-grid">
      {repeat(8, (i) => (
        <Card as="article" className="product-card piece" key={i}>
          <CardContent className="product-card-link">
            <div className="product-image-wrap">
              <Skeleton className="sk-cover" />
              <Skeleton className="sk-heart" />
              <Skeleton className="sk-badge" />
            </div>
            <div className="product-meta">
              <Lines count={2} />
              <Skeleton className="sk-price" />
            </div>
          </CardContent>
          <Skeleton className="sk-add" />
        </Card>
      ))}
    </div>
  )
}
export function HomeLoading() {
  return (
    <Loading kind="categories">
      <section className="section shell">
        <div className="section-heading">
          <Skeleton className="sk-title" />
        </div>
        <div className="category-grid">
          {repeat(8, (i) => (
            <Skeleton key={i} className="sk-category" />
          ))}
        </div>
      </section>
      <section className="section product-section">
        <div className="shell">
          <Skeleton className="sk-title" />
          <ProductGrid />
        </div>
      </section>
    </Loading>
  )
}
function Rows({ count = 4, media = false }: { count?: number; media?: boolean }) {
  return (
    <div>
      {repeat(count, (i) => (
        <div key={i} className="sk-row">
          {media && <Skeleton className="sk-thumb" />}
          <Lines />
          <Skeleton className="sk-pill" />
        </div>
      ))}
    </div>
  )
}
export function AdminLoading({
  tab,
  standalone = false,
}: {
  tab: string
  standalone?: boolean
}) {
  const detail = useLocation().pathname.startsWith('/admin/orders/')
  return (
    <Loading kind={detail ? 'order-detail' : tab} className={standalone ? 'sk-panel' : ''}>
      {standalone && <Skeleton className="sk-sidebar" />}
      <div className="sk-admin-body">
        {standalone && <Skeleton className="sk-heading" />}
        <div className="sk-toolbar">
          <Skeleton />
          <Skeleton />
        </div>
        {tab === 'dashboard' ? (
          <>
            <div className="sk-metrics">
              {repeat(4, (i) => (
                <Card key={i} className="paper">
                  <Lines />
                </Card>
              ))}
            </div>
            <div className="sk-reports">
              {repeat(2, (i) => (
                <Card key={i} className="paper">
                  <Skeleton className="sk-heading" />
                  <Rows count={3} />
                </Card>
              ))}
            </div>
          </>
        ) : detail ? (
          <div className="sk-reports">
            <Card className="paper">
              <Rows count={3} media />
            </Card>
            <Card className="paper">
              <Lines count={5} />
            </Card>
          </div>
        ) : (
          <Card className="paper">
            <Rows count={7} media={tab !== 'orders' && tab !== 'reviews'} />
          </Card>
        )}
      </div>
    </Loading>
  )
}
export function OrdersLoading() {
  return (
    <Loading kind="orders">
      {repeat(2, (i) => (
        <Card className="paper" key={i}>
          <CardHeader>
            <Lines count={3} />
          </CardHeader>
          <Rows count={1} media />
        </Card>
      ))}
    </Loading>
  )
}
function BasketLoading({ route }: { route: string }) {
  const cart = route === 'cart'
  return (
    <Loading kind={route} className="shell basket">
      {!cart && <Skeleton className="sk-steps" />}
      <Skeleton className="sk-title" />
      <div className="basket-grid">
        {cart ? (
          <Rows media count={2} />
        ) : route === 'checkout' ? (
          <Card className="paper fields delivery-form sk-form">
            {repeat(8, (i) => (
              <Skeleton className={i === 2 || i === 7 ? 'wide' : ''} key={i} />
            ))}
          </Card>
        ) : (
          <Card className="paper sk-form">
            <Lines count={4} />
            <Skeleton />
            <Skeleton />
          </Card>
        )}
        <Card className="paper basket-summary sk-form">
          <Skeleton className="sk-heading" />
          {cart ? <Lines count={3} /> : <Rows count={2} media />}
          <Skeleton />
        </Card>
      </div>
    </Loading>
  )
}
export function RouteFallback() {
  const { pathname } = useLocation()
  const [, route, sub] = pathname.split('/')
  if (route === 'admin') return <AdminLoading tab={sub || 'dashboard'} standalone />
  if (route === 'payment' && sub === 'result')
    return (
      <Loading kind="result" className="shell basket">
        <Card className="paper result-paper sk-form">
          <Skeleton className="sk-pill" />
          <Lines count={3} />
          <Skeleton />
        </Card>
      </Loading>
    )
  if (['cart', 'checkout', 'payment'].includes(route))
    return <BasketLoading route={route} />
  if (route === 'orders')
    return (
      <div className="shell basket">
        <Skeleton className="sk-title" />
        <OrdersLoading />
      </div>
    )
  if (route === 'product')
    return (
      <Loading kind="product" className="product-page shell">
        <Skeleton className="sk-steps" />
        <div className="product-detail-grid">
          <div className="product-gallery">
            <Skeleton className="gallery-main" />
            <div className="sk-thumbs">
              {repeat(3, (i) => (
                <Skeleton className="sk-thumb" key={i} />
              ))}
            </div>
          </div>
          <div className="product-info sk-form">
            <Skeleton className="sk-pill" />
            <Skeleton className="sk-title" />
            <Lines count={3} />
            <Skeleton />
            <Lines count={5} />
          </div>
        </div>
      </Loading>
    )
  if (route === 'auth' || route === 'profile')
    return (
      <Loading kind={route} className="shell basket">
        <Card className="paper sk-form sk-account">
          <Skeleton className="sk-title" />
          <Lines />
          <Skeleton />
          <Skeleton />
          <Skeleton />
        </Card>
      </Loading>
    )
  if (route === 'compare')
    return (
      <Loading kind="compare" className="shell discover">
        <Skeleton className="sk-title" />
        <div className="compare-list">
          {repeat(3, (i) => (
            <Card key={i} className="paper">
              <Skeleton className="sk-category" />
              <Lines count={6} />
            </Card>
          ))}
        </div>
      </Loading>
    )
  return (
    <Loading
      kind={route}
      className={route === 'finder' ? 'shell discover' : 'shell shop-page'}
    >
      {route === 'finder' ? (
        <>
          <div className="finder-heading">
            <Skeleton className="sk-title" />
            <Skeleton className="sk-pill" />
          </div>
          <Card className="paper finder">
            {repeat(2, (i) => (
              <div className="sk-slot" key={i}>
                <Skeleton />
                <Skeleton />
              </div>
            ))}
            <div className="sk-range">
              <Skeleton />
              <Skeleton />
            </div>
          </Card>
          <Skeleton className="finder-results" />
        </>
      ) : (
        <>
          <div className="sk-catalog-heading">
            <Skeleton className="sk-title" />
            <Skeleton className="sk-pill" />
          </div>
          {route !== 'favorites' && (
            <div className="sk-filters">
              <Skeleton />
              <div className="sk-chips">
                {repeat(9, (i) => (
                  <Skeleton className="sk-pill" key={i} />
                ))}
              </div>
              <Skeleton />
              <Skeleton />
            </div>
          )}
          <Skeleton className="sk-total" />
        </>
      )}
      <ProductGrid />
    </Loading>
  )
}
