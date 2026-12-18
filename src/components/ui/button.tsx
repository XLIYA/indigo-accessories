// Adapted from https://ui.shadcn.com/r/styles/new-york-v4/button.json
import * as React from 'react'

import { Slot } from 'radix-ui'

function Button({
  className,
  variant = 'default',
  size = 'default',
  asChild = false,
  ...props
}: React.ComponentProps<'button'> & {
  variant?: 'default' | 'outline' | 'ghost'
  size?: 'default' | 'sm' | 'icon'
  asChild?: boolean
}) {
  const Comp = asChild ? Slot.Root : 'button'

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={className}
      {...props}
    />
  )
}

export { Button }
