import * as LayoutUI from '../../components/ui/layout'
import { WifiOff } from 'lucide-react'

export function OfflineAdminNotice() {
  return (
    <LayoutUI.Box className="offline-admin-notice" role="status">
      <WifiOff aria-hidden="true" />
      <LayoutUI.Box>
        <LayoutUI.Inline as="strong">اتصال اینترنت قطع است</LayoutUI.Inline>
        <LayoutUI.Text>
          اطلاعات فعلی را می‌بینی، اما ویرایش‌ها تا وصل‌شدن دوباره اینترنت غیرفعال‌اند.
        </LayoutUI.Text>
      </LayoutUI.Box>
    </LayoutUI.Box>
  )
}
