import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import userEvent from '@testing-library/user-event'
import { ProductGallery } from './ProductGallery'

describe('ProductGallery', () => {
  it('changes the full image and exposes its index', async () => {
    render(<ProductGallery images={['a.jpg', 'b.jpg']} name="نمونه" />)
    await userEvent.click(screen.getByRole('button', { name: 'نمایش تصویر ۲' }))
    expect(screen.getByAltText('نمونه، تصویر 2')).toHaveAttribute('src', 'b.jpg')
  })
  it('handles a product with no photos', () => {
    render(<ProductGallery images={[]} name="نمونه" />)
    expect(screen.getByText('تصویر موجود نیست')).toBeVisible()
  })
})
