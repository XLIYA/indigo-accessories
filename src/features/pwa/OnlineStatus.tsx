import { WifiOff } from 'lucide-react'

export function OfflineAdminNotice() {
  return (
    <div className="offline-admin-notice" role="status">
      <WifiOff aria-hidden="true" />
      <div>
        <strong>اتصال اینترنت قطع است</strong>
        <span>
          اطلاعات فعلی را می‌بینی، اما ویرایش‌ها تا وصل‌شدن دوباره اینترنت
          غیرفعال‌اند.
        </span>
      </div>
    </div>
  )
}
