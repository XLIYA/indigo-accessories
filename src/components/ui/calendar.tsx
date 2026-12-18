// Adapted from https://ui.shadcn.com/r/styles/new-york-v4/calendar.json

import * as React from 'react'

import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { type DayButton } from 'react-day-picker'

import { Button } from './button'

import { DayPicker } from 'react-day-picker/persian'
import 'react-day-picker/style.css'
function Calendar({ components, ...props }: React.ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      dir="rtl"
      numerals="arabext"
      showOutsideDays
      components={{
        Root: ({ className, rootRef, ...props }) => {
          return <div data-slot="calendar" ref={rootRef} className={className} {...props} />
        },
        Chevron: ({ className, orientation, ...props }) => {
          if (orientation === 'left') {
            return <ChevronLeftIcon className={className} {...props} />
          }

          if (orientation === 'right') {
            return <ChevronRightIcon className={className} {...props} />
          }

          return <ChevronDownIcon className={className} {...props} />
        },
        DayButton: CalendarDayButton,
        WeekNumber: ({ children, ...props }) => {
          return (
            <td {...props}>
              <div>{children}</div>
            </td>
          )
        },
        ...components,
      }}
      {...props}
    />
  )
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      data-day={day.date.toLocaleDateString('fa-IR')}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={className}
      {...props}
    />
  )
}

export { Calendar, CalendarDayButton }
