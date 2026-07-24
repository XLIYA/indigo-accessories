import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { InstallAppCard } from './InstallAppCard'
import { startInstallPromptCapture } from './install-prompt'

startInstallPromptCapture()

describe('InstallAppCard', () => {
  it('shows iOS Add to Home Screen guidance', () => {
    render(<InstallAppCard platform="ios" standalone={false} />)

    expect(screen.getByText(/Add to Home Screen/)).toBeVisible()
  })

  it('runs the Android install prompt', async () => {
    const user = userEvent.setup()
    const prompt = vi.fn().mockResolvedValue(undefined)
    const installEvent = new Event('beforeinstallprompt')
    Object.assign(installEvent, {
      prompt,
      userChoice: Promise.resolve({ outcome: 'accepted', platform: 'web' }),
    })
    act(() => window.dispatchEvent(installEvent))
    render(<InstallAppCard platform="android" standalone={false} />)

    await user.click(screen.getByRole('button', { name: 'نصب اپ مدیریت' }))
    expect(prompt).toHaveBeenCalledOnce()
  })

  it('stays hidden in standalone mode', () => {
    const { container } = render(
      <InstallAppCard platform="android" standalone />,
    )

    expect(container).toBeEmptyDOMElement()
  })
})
