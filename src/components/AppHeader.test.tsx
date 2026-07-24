import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import type { Category } from '../lib/types'
import { AppHeader } from './AppHeader'

const category: Category = {
  id: 'category-bracelets',
  name: 'دستبندها',
  slug: 'bracelets',
  description: 'دستبندهای ایندیگو',
  image: '/bracelets.jpg',
}

describe('AppHeader', () => {
  it('keeps favorites and profile as separate destinations', () => {
    render(
      <MemoryRouter>
        <AppHeader categories={[category]} wishlistCount={2} />
      </MemoryRouter>,
    )

    expect(screen.getByRole('banner')).toBeVisible()
    expect(
      screen.getByRole('navigation', { name: 'منوی اصلی' }),
    ).toBeVisible()
    expect(screen.getByRole('link', { name: 'پسندیده‌ها، ۲ محصول' })).toHaveAttribute(
      'href',
      '/favorites',
    )
    expect(screen.getByRole('link', { name: 'پروفایل' })).toHaveAttribute(
      'href',
      '/profile',
    )
  })

  it('opens a data-driven category menu', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <AppHeader categories={[category]} />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: 'دسته‌بندی‌ها' }))

    expect(screen.getByRole('menuitem', { name: category.name })).toHaveAttribute(
      'href',
      `/shop?category=${category.slug}`,
    )
  })
})
