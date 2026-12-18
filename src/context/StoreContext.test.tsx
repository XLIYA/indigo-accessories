import { Box, Text } from '../components/ui/layout'
import { Button } from '../components/ui/button'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { demoCategories, demoProducts, demoProfile, demoReviews } from '../lib/demo-data'
import type { StoreContextValue } from './store-context'
import { StoreProvider } from './StoreContext'
import { useStore } from './useStore'

const repository = vi.hoisted(() => ({
  syncLike: vi.fn(),
}))

vi.mock('../lib/supabase', () => ({
  isSupabaseConfigured: true,
  supabase: {
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: {
          user: {
            id: demoProfile.id,
            email: demoProfile.email,
          },
        },
      }),
      onAuthStateChange: vi.fn().mockImplementation((cb) => {
        queueMicrotask(() => cb('INITIAL_SESSION', { user: demoProfile }))
        return {
          data: { subscription: { unsubscribe: vi.fn() } },
        }
      }),
      signOut: vi.fn(),
    },
  },
}))

vi.mock('../lib/supabase-repository', () => ({
  getLikes: vi.fn().mockResolvedValue([]),
  getProfile: vi.fn().mockResolvedValue(demoProfile),
  increaseProductView: vi.fn(),
  insertReview: vi.fn(),
  loadCatalog: vi.fn().mockResolvedValue({
    products: demoProducts,
    categories: demoCategories,
    reviews: demoReviews,
  }),
  removeCategory: vi.fn(),
  removeProduct: vi.fn(),
  syncLike: repository.syncLike,
  upsertCategory: vi.fn(),
  upsertProduct: vi.fn(),
}))

interface StoreWithNotice extends StoreContextValue {
  notice: { type: 'success' | 'error'; message: string } | null
}

function LikeHarness() {
  const store = useStore() as StoreWithNotice
  return (
    <>
      <Text>{store.profile ? 'آماده' : 'در حال بارگذاری'}</Text>
      <Button type="button" onClick={() => store.toggleLike(demoProducts[0].id)}>
        پسندیدن
      </Button>
      <Text data-testid="liked-products">{store.likedProductIds.join(',')}</Text>
      {store.notice && <Box role="status">{store.notice.message}</Box>}
    </>
  )
}

describe('StoreProvider mutations', () => {
  beforeEach(() => {
    localStorage.clear()
    repository.syncLike.mockReset()
  })

  it('rolls back a like when Supabase cannot persist it', async () => {
    const user = userEvent.setup()
    repository.syncLike.mockRejectedValueOnce(new Error('network down'))

    render(
      <StoreProvider>
        <LikeHarness />
      </StoreProvider>,
    )

    await screen.findByText('آماده')
    await user.click(screen.getByRole('button', { name: 'پسندیدن' }))

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('پسندیده ذخیره نشد')
    })
    expect(screen.getByRole('status')).toBeVisible()
    expect(screen.getByTestId('liked-products')).not.toHaveTextContent(demoProducts[0].id)
  })
})
