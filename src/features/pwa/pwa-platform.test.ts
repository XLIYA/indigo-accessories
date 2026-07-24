import { describe, expect, it, vi } from 'vitest'
import {
  detectInstallPlatform,
  isStandaloneDisplay,
} from './pwa-platform'

describe('PWA platform helpers', () => {
  it('detects iOS and Android user agents', () => {
    expect(
      detectInstallPlatform(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148',
      ),
    ).toBe('ios')
    expect(
      detectInstallPlatform(
        'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/136.0 Mobile Safari/537.36',
      ),
    ).toBe('android')
  })

  it('detects standalone display mode', () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: vi.fn().mockReturnValue({
        matches: true,
        media: '(display-mode: standalone)',
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }),
    })

    expect(isStandaloneDisplay()).toBe(true)
  })
})
