export type InstallPlatform = 'ios' | 'android' | 'other'

interface StandaloneNavigator extends Navigator {
  standalone?: boolean
}

export function detectInstallPlatform(userAgent: string): InstallPlatform {
  if (/android/i.test(userAgent)) return 'android'
  if (/iphone|ipad|ipod/i.test(userAgent)) return 'ios'
  if (/macintosh/i.test(userAgent) && /mobile/i.test(userAgent)) return 'ios'
  return 'other'
}

export function isStandaloneDisplay(): boolean {
  const navigatorWithStandalone = navigator as StandaloneNavigator
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    navigatorWithStandalone.standalone === true
  )
}
