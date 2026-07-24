import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App', () => {
  it('renders the Indigo Accessories storefront shell', async () => {
    render(<App />)

    expect(await screen.findByRole('banner')).toBeInTheDocument()
    expect(
      screen.getByRole('navigation', { name: 'منوی اصلی' }),
    ).toBeInTheDocument()
  })
})
