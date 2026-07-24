import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { demoProducts } from '../../lib/demo-data'
import { ProductCard } from './ProductCard'

describe('ProductCard', () => {
  it('links the complete product card to its detail page', () => {
    render(
      <MemoryRouter>
        <ProductCard
          product={demoProducts[0]}
          liked={false}
          onToggleLike={() => undefined}
        />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('link', { name: /دستبند فیروزه ایندیگو/ }),
    ).toHaveAttribute('href', '/product/turquoise-indigo-cuff')
    expect(screen.getByRole('button', { name: /پسندیدن/ })).toBeVisible()
  })
})
