import { useRef } from 'react'
import { Search, X } from 'lucide-react'
import { Button, Input } from './ui/Controls'
import { Box } from './ui/layout'

interface SearchFieldProps {
  value: string
  onChange: (value: string) => void
  placeholder: string
  label?: string
  autoFocus?: boolean
}

export function SearchField({
  value,
  onChange,
  placeholder,
  label = placeholder,
  autoFocus,
}: SearchFieldProps) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <Box className="search-field">
      <Search aria-hidden="true" />
      <Input
        type="search"
        ref={input}
        value={value}
        aria-label={label}
        placeholder={placeholder}
        autoFocus={autoFocus}
        onChange={(event) => onChange(event.target.value)}
      />
      {value && (
        <Button
          type="button"
          onClick={() => {
            onChange('')
            input.current?.focus()
          }}
          aria-label="پاک کردن جست‌وجو"
        >
          <X aria-hidden="true" />
        </Button>
      )}
    </Box>
  )
}
