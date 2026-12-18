// Adapted from https://ui.shadcn.com/r/styles/new-york-v4/badge.json
import * as React from 'react'

import { Slot } from 'radix-ui'

function Badge({
  className,
  variant = 'default',
  asChild = false,
  ...props
}: React.ComponentProps<'span'> & { variant?: 'default' | 'outline'; asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'span'

  return <Comp data-slot="badge" data-variant={variant} className={className} {...props} />
}

export { Badge }
