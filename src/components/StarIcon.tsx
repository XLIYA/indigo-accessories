interface StarIconProps {
  color?: 'pink' | 'periwinkle' | 'lime' | 'ink'
  size?: number
  rotation?: number
  className?: string
  label?: string
}

const colors = {
  pink: '#e85aa7',
  periwinkle: '#7f9fff',
  lime: '#d4e86a',
  ink: '#151611',
}

export function StarIcon({
  color = 'pink',
  size = 28,
  rotation = 0,
  className,
  label,
}: StarIconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 220 220"
      aria-hidden={label ? undefined : true}
      role={label ? 'img' : 'presentation'}
      aria-label={label}
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      <path
        fill={colors[color]}
        d="M110 8 L123 63 L170 38 L148 83 L212 88 L157 108 L186 164 L131 132 L120 214 L98 141 L56 173 L72 122 L12 112 L66 92 L42 47 L92 67 Z"
      />
    </svg>
  )
}
