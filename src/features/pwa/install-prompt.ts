export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{
    outcome: 'accepted' | 'dismissed'
    platform: string
  }>
}

let deferredInstallPrompt: BeforeInstallPromptEvent | null = null
let capturing = false

export function startInstallPromptCapture() {
  if (capturing) return
  capturing = true

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferredInstallPrompt = event as BeforeInstallPromptEvent
    window.dispatchEvent(new CustomEvent('indigo-installprompt-ready'))
  })

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null
  })
}

export function getInstallPrompt() {
  return deferredInstallPrompt
}

export function clearInstallPrompt() {
  deferredInstallPrompt = null
}
