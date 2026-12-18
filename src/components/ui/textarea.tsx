// Adapted from https://ui.shadcn.com/r/styles/new-york-v4/textarea.json
import * as React from 'react'

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return <textarea data-slot="textarea" className={className} {...props} />
}

export { Textarea }
