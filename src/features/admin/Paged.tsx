import * as LayoutUI from '../../components/ui/layout'
import { Button } from '../../components/ui/Controls'
import { useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { formatNumber } from '../../lib/format'
export function Paged<T>({ rows, render }: { rows: T[]; render: (row: T) => ReactNode }) {
  const [page, setPage] = useState(1),
    last = Math.max(1, Math.ceil(rows.length / 8)),
    current = Math.min(last, page)
  if (!rows.length)
    return <LayoutUI.Paragraph className="empty-state">موردی پیدا نشد.</LayoutUI.Paragraph>
  return (
    <>
      {rows.slice((current - 1) * 8, current * 8).map(render)}
      {last > 1 && (
        <LayoutUI.Box className="pager">
          <Button
            aria-label="قبلی"
            disabled={current === 1}
            onClick={() => setPage(current - 1)}
          >
            <ChevronRight />
          </Button>
          صفحه {formatNumber(current)} از {formatNumber(last)}
          <Button
            aria-label="بعدی"
            disabled={current === last}
            onClick={() => setPage(current + 1)}
          >
            <ChevronLeft />
          </Button>
        </LayoutUI.Box>
      )}
    </>
  )
}
