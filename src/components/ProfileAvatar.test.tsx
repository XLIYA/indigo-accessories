import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { avatarOptions, readIdentity } from '../lib/avatars'
import { ProfileAvatar } from './ProfileAvatar'

it.each(avatarOptions)(
  'renders the legacy $label avatar with Lucide and keeps the display name clean',
  ({ legacy, value }) => {
    const profile = readIdentity(legacy + ' نازنین', '')
    expect(profile).toEqual({ displayName: 'نازنین', avatarUrl: value })
    const { container } = render(
      <ProfileAvatar name={profile.displayName} avatar={profile.avatarUrl} size={24} />,
    )
    expect(container.querySelector('svg.lucide')).toHaveAttribute('width', '24')
    expect(container).not.toHaveTextContent(legacy)
  },
)

it('preserves uploaded photos, including for accounts that used a preset earlier', () => {
  const url = 'https://example.com/avatar.webp'
  const profile = readIdentity(avatarOptions[0].legacy + ' غزل', url)
  render(<ProfileAvatar name={profile.displayName} avatar={profile.avatarUrl} size={66} />)
  expect(screen.getByRole('img', { name: 'آواتار غزل' })).toHaveAttribute('src', url)
})

it('keeps initials for profiles without a picture', () => {
  render(<ProfileAvatar name="سارا" avatar="" size={24} />)
  expect(screen.getByText('س')).toBeVisible()
})
