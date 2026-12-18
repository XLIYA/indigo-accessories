import { Badge } from '../../components/ui/badge'
import * as LayoutUI from '../../components/ui/layout'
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
    <LayoutUI.Region
      as="section"
      className="install-app-card"
      aria-labelledby="install-app-title"
    >
      <LayoutUI.Box className="install-app-icon">
        <Smartphone aria-hidden="true" />
      </LayoutUI.Box>
      <LayoutUI.Box>
        <Badge className="eyebrow latin">INDIGO IN YOUR POCKET</Badge>
        <LayoutUI.Heading as="h2" id="install-app-title">
          اپ مدیریت را نصب کن
        </LayoutUI.Heading>
        {resolvedPlatform === 'ios' ? (
          <LayoutUI.Paragraph>
            در Safari دکمهٔ <Share aria-label="Share" /> را بزن و سپس
            <LayoutUI.Inline as="bdi" dir="ltr">
              {' '}
              Add to Home Screen{' '}
            </LayoutUI.Inline>
            را انتخاب کن.
          </LayoutUI.Paragraph>
        ) : installPrompt ? (
          <LayoutUI.Paragraph>
            پنل ایندیگو را مثل یک اپ مستقل و سریع از صفحهٔ اصلی باز کن.
          </LayoutUI.Paragraph>
        ) : (
          <LayoutUI.Paragraph>
            از منوی مرورگر گزینهٔ «نصب برنامه» یا «افزودن به صفحه اصلی» را انتخاب کن.
          </LayoutUI.Paragraph>
        )}
      </LayoutUI.Box>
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
    </LayoutUI.Region>
  )
}
