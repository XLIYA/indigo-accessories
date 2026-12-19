import { Sparkle } from 'lucide-react'

interface BrandSparkleProps {
  color?: 'pink' | 'periwinkle'
  size: number
  rotation?: number
  className?: string
}

export function BrandSparkle({
  color = 'pink',
  size,
  rotation = 0,
  className,
}: BrandSparkleProps) {
  return (
    <Sparkle
      aria-hidden="true"
      size={size}
      className={className}
      fill="currentColor"
      strokeWidth={1}
      style={{
        color: 'var(--color-' + color + ')',
        transform: 'rotate(' + rotation + 'deg)',
      }}
    />
  )
}
