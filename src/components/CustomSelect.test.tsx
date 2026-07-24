import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CustomSelect } from './CustomSelect'

const options = [
  { value: 'featured', label: 'پیشنهاد ایندیگو' },
  { value: 'newest', label: 'تازه‌ترین' },
  { value: 'price-asc', label: 'ارزان‌ترین' },
]

describe('CustomSelect', () => {
  it('opens and selects an option without a native select', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const { container } = render(
      <CustomSelect
        label="مرتب‌سازی"
        value="featured"
        options={options}
        onChange={onChange}
      />,
    )

    expect(container.querySelector('select')).not.toBeInTheDocument()
    await user.click(screen.getByRole('combobox', { name: 'مرتب‌سازی' }))
    await user.click(screen.getByRole('option', { name: 'تازه‌ترین' }))

    expect(onChange).toHaveBeenCalledWith('newest')
  })

  it('supports keyboard selection', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <CustomSelect
        label="مرتب‌سازی"
        value="featured"
        options={options}
        onChange={onChange}
      />,
    )

    const trigger = screen.getByRole('combobox', { name: 'مرتب‌سازی' })
    trigger.focus()
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}')

    expect(onChange).toHaveBeenCalledWith('newest')
  })
})
