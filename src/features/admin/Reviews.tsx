import * as LayoutUI from '../../components/ui/layout'
import { Card } from '../../components/ui/card'
import { Button } from '../../components/ui/Controls'
import { useStore } from '../../context/useStore'
import { formatNumber } from '../../lib/format'
import { supabase } from '../../lib/supabase'
import { Paged } from './Paged'
export function Reviews() {
  const { reviews: list, setReviews: setList, notify } = useStore()
  return (
    <Card className="paper">
      <Paged
        rows={list}
        render={(r) => (
          <LayoutUI.Box key={r.id} className="record">
            <LayoutUI.Box>
              <LayoutUI.Inline as="strong">
                {r.reviewerName} · {formatNumber(r.rating)} از ۵
              </LayoutUI.Inline>
              <LayoutUI.Paragraph>{r.comment}</LayoutUI.Paragraph>
            </LayoutUI.Box>
            <Button
              onClick={async () => {
                if (supabase) {
                  const { error } = await supabase
                    .from('reviews')
                    .update({ featured: !r.featured })
                    .eq('id', r.id)
                    .select('id')
                    .single()
                  if (error) return notify('تغییر ذخیره نشد.')
                }
                setList(
                  list.map((i) => (i.id === r.id ? { ...r, featured: !r.featured } : i)),
                )
              }}
            >
              {r.featured ? 'حذف از ویترین' : 'نمایش در ویترین'}
            </Button>
          </LayoutUI.Box>
        )}
      />
    </Card>
  )
}
