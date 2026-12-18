import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './refresh.css'
import './experience.css'
import './components/ui/indigo.css'
import './components/ui/loading.css'
import App from './App.tsx'
import { registerSW } from 'virtual:pwa-register'
import { startInstallPromptCapture } from './features/pwa/install-prompt'

startInstallPromptCapture()
registerSW({
  immediate: false,
  onRegisterError(error) {
    console.error('ثبت نسخه نصب‌شونده ایندیگو ناموفق بود', error)
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
