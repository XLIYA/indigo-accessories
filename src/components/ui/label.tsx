// Adapted from https://ui.shadcn.com/r/styles/new-york-v4/label.json

import * as React from 'react'

import { Label as LabelPrimitive } from 'radix-ui'

function Label({ className, ...props }: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return <LabelPrimitive.Root data-slot="label" className={className} {...props} />
}

export { Label }
