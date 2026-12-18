// Adapted from https://ui.shadcn.com/r/styles/new-york-v4/skeleton.json

function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="skeleton" className={className} {...props} />
}

export { Skeleton }
