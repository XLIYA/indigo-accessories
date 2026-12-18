// Adapted from https://ui.shadcn.com/r/styles/new-york-v4/empty.json

function Empty({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="empty" className={className} {...props} />
}

function EmptyHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="empty-header" className={className} {...props} />
}

export { Empty, EmptyHeader }
