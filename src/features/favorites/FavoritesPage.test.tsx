import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { StoreContext, type StoreContextValue } from '../../context/store-context'
import { demoCategories, demoProducts, demoProfile, demoReviews } from '../../lib/demo-data'
import { FavoritesPage } from './FavoritesPage'

function createStore(overrides: Partial<StoreContextValue> = {}): StoreContextValue {
  return {
    products: demoProducts,
    categories: demoCategories,
    reviews: demoReviews,
    profile: demoProfile,
    likedProductIds: [demoProducts[0].id],
    notice: null,
    ready: true,
    demoMode: true,
    setReviews: vi.fn(),
    setProducts: vi.fn(),
    notify: vi.fn(),
    toggleLike: vi.fn(),
    addReview: vi.fn(),
    saveProduct: vi.fn(),
    deleteProduct: vi.fn(),
    saveCategory: vi.fn(),
    deleteCategory: vi.fn(),
    updateProfile: vi.fn(),
    signOut: vi.fn(),
    signInDemo: vi.fn(),
    incrementView: vi.fn(),
    dismissNotice: vi.fn(),
    ...overrides,
  }
}

describe('FavoritesPage', () => {
  it('shows liked products and allows removing them', async () => {
    const user = userEvent.setup()
    const toggleLike = vi.fn()
    const store = createStore({ toggleLike })

    render(
      <MemoryRouter>
        <StoreContext.Provider value={store}>
          <FavoritesPage />
        </StoreContext.Provider>
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'پسندیده‌های تو' })).toBeVisible()
    expect(screen.getByText(demoProducts[0].name)).toBeVisible()

    await user.click(
      screen.getByRole('button', {
        name: `حذف ${demoProducts[0].name} از پسندیده‌ها`,
      }),
    )
    expect(toggleLike).toHaveBeenCalledWith(demoProducts[0].id)
  })

  it('guides an empty list back to the shop', () => {
    render(
      <MemoryRouter>
        <StoreContext.Provider value={createStore({ likedProductIds: [] })}>
          <FavoritesPage />
        </StoreContext.Provider>
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: 'رفتن به فروشگاه' })).toHaveAttribute(
      'href',
      '/shop',
    )
  })
})
