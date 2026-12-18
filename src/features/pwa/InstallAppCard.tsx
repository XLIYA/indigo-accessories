import { Button } from '../../components/ui/Controls'
import { Download, Share, Smartphone } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  detectInstallPlatform,
  isStandaloneDisplay,
  type InstallPlatform,
} from './pwa-platform'
import {
  clearInstallPrompt,
  getInstallPrompt,
  type BeforeInstallPromptEvent,
} from './install-prompt'

interface InstallAppCardProps {
  platform?: InstallPlatform
  standalone?: boolean
}

export function InstallAppCard({ platform, standalone }: InstallAppCardProps) {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(() =>
    getInstallPrompt(),
  )
  const [installed, setInstalled] = useState(false)
  const resolvedPlatform = platform ?? detectInstallPlatform(navigator.userAgent)
  const resolvedStandalone = standalone ?? isStandaloneDisplay()

  useEffect(() => {
    function useCapturedPrompt() {
      setInstallPrompt(getInstallPrompt())
    }

    function handleInstalled() {
      setInstalled(true)
      setInstallPrompt(null)
    }

    window.addEventListener('indigo-installprompt-ready', useCapturedPrompt)
    window.addEventListener('appinstalled', handleInstalled)
    return () => {
      window.removeEventListener('indigo-installprompt-ready', useCapturedPrompt)
      window.removeEventListener('appinstalled', handleInstalled)
    }
  }, [])

  if (resolvedStandalone || installed) return null

  async function install() {
    if (!installPrompt) return
    await installPrompt.prompt()
    await installPrompt.userChoice
    clearInstallPrompt()
    setInstallPrompt(null)
  }

  return (
    <section className="install-app-card" aria-labelledby="install-app-title">
      <div className="install-app-icon">
        <Smartphone aria-hidden="true" />
      </div>
      <div>
        <span className="eyebrow latin">INDIGO IN YOUR POCKET</span>
        <h2 id="install-app-title">اپ مدیریت را نصب کن</h2>
        {resolvedPlatform === 'ios' ? (
          <p>
            در Safari دکمهٔ <Share aria-label="Share" /> را بزن و سپس
            <bdi dir="ltr"> Add to Home Screen </bdi>
            را انتخاب کن.
          </p>
        ) : installPrompt ? (
          <p>پنل ایندیگو را مثل یک اپ مستقل و سریع از صفحهٔ اصلی باز کن.</p>
        ) : (
          <p>از منوی مرورگر گزینهٔ «نصب برنامه» یا «افزودن به صفحه اصلی» را انتخاب کن.</p>
        )}
      </div>
      {resolvedPlatform !== 'ios' && installPrompt && (
        <Button
          type="button"
          className="button button-dark"
          onClick={install}
          aria-label="نصب اپ مدیریت"
        >
          <Download aria-hidden="true" /> نصب اپ مدیریت
        </Button>
      )}
    </section>
  )
}
