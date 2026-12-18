import * as LayoutUI from './ui/layout'
import { lazy, Suspense, useId, useState, type Ref } from 'react'
import { CalendarDays } from 'lucide-react'
import { Button } from './ui/button'
import { Label } from './ui/label'
import { Popover, PopoverTrigger, PopoverContent } from './ui/popover'
import { Skeleton } from './ui/skeleton'
const Calendar = lazy(() => import('./ui/calendar').then((m) => ({ default: m.Calendar })))

const dateOf = (s?: string) =>
  s && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s))
    ? new Date(s + 'T12:00:00')
    : undefined
function localDay(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
type Props = {
  label: string
  value: string
  min?: string
  max?: string
  onChange: (value: string) => void
  error?: string
  ref?: Ref<HTMLButtonElement>
  onBlur?: () => void
  required?: boolean
}
export function PersianDatePicker({
  label,
  value,
  min,
  max,
  onChange,
  ref,
  error,
  onBlur,
  required,
}: Props) {
  const [open, setOpen] = useState(false),
    id = useId()
  const selected = dateOf(value),
    start = dateOf(min),
    end = dateOf(max)
  const initial =
    selected ??
    (start && start > new Date() ? start : end && end < new Date() ? end : undefined)
  return (
    <LayoutUI.Box className="choice-field date-field" data-slot="field">
      <Label htmlFor={id}>{label}</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            ref={ref}
            onBlur={onBlur}
            className="date-trigger"
            aria-invalid={!!error}
            aria-describedby={error ? id + '-error' : undefined}
          >
            <CalendarDays size={17} />
            {selected
              ? selected.toLocaleDateString('fa-IR-u-ca-persian', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })
              : 'انتخاب تاریخ'}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          dir="rtl"
          className="calendar-popover"
          collisionPadding={10}
          align="start"
          aria-label={label}
        >
          <Suspense fallback={<Skeleton className="sk-calendar" />}>
            <Calendar
              mode="single"
              autoFocus
              defaultMonth={initial}
              selected={selected}
              startMonth={start}
              endMonth={end}
              disabled={(date) =>
                (!!min && localDay(date) < min) || (!!max && localDay(date) > max)
              }
              onSelect={(date) => {
                if (date) {
                  onChange(localDay(date))
                  setOpen(false)
                }
              }}
            />
          </Suspense>
          {!required && selected && (
            <Button
              type="button"
              className="text-link"
              onClick={() => {
                onChange('')
                setOpen(false)
              }}
            >
              پاک کردن تاریخ
            </Button>
          )}
        </PopoverContent>
      </Popover>
      {error && (
        <LayoutUI.Inline as="small" role="alert" id={id + '-error'}>
          {error}
        </LayoutUI.Inline>
      )}
    </LayoutUI.Box>
  )
}
