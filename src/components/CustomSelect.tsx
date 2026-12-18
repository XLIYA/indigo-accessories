import * as LayoutUI from './ui/layout'
import { useId, type Ref } from 'react'
import { Label } from './ui/label'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from './ui/select'

interface CustomSelectProps {
  label: string
  options: readonly { label: string; value: string }[]
  value?: string
  defaultValue?: string
  name?: string
  placeholder?: string
  onChange?: (value: string) => void
  onBlur?: () => void
  ref?: Ref<HTMLButtonElement>
  error?: string
  hideLabel?: boolean
}

// Radix reserves "" for an unselected trigger. Empty filter choices mean “all”.
const encode = (value: string) => (value === '' ? '__all__' : value)
export function CustomSelect({
  label,
  options,
  value,
  defaultValue,
  name,
  onChange,
  onBlur,
  ref,
  placeholder,
  error,
  hideLabel,
}: CustomSelectProps) {
  const id = useId()
  const selected =
    value === undefined ? undefined : value === '' && placeholder ? '' : encode(value)
  return (
    <LayoutUI.Box className="choice-field" data-slot="field">
      {!hideLabel && <Label htmlFor={id}>{label}</Label>}
      <Select
        name={name}
        value={selected}
        defaultValue={defaultValue === undefined ? undefined : encode(defaultValue)}
        disabled={!options.length}
        onValueChange={(v) => onChange?.(v === '__all__' ? '' : v)}
      >
        <SelectTrigger
          id={id}
          ref={ref}
          aria-label={label}
          aria-invalid={!!error}
          aria-describedby={error ? id + '-error' : undefined}
          onBlur={onBlur}
        >
          <SelectValue placeholder={placeholder || 'انتخاب کنید'} />
        </SelectTrigger>
        <SelectContent sideOffset={6} collisionPadding={12}>
          {options.map((o) => (
            <SelectItem key={o.value} value={encode(o.value)}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && (
        <LayoutUI.Inline as="small" role="alert" id={id + '-error'}>
          {error}
        </LayoutUI.Inline>
      )}
    </LayoutUI.Box>
  )
}
