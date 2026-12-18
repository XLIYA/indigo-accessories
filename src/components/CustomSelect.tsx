import { Button } from './ui/Controls'
import { Check, ChevronDown } from 'lucide-react'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'

export interface SelectOption {
  value: string
  label: string
}

interface CustomSelectProps {
  label: string
  value: string
  options: SelectOption[]
  onChange: (value: string) => void
}

export function CustomSelect({ label, value, options, onChange }: CustomSelectProps) {
  const [open, setOpen] = useState(false)
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  )
  const [activeIndex, setActiveIndex] = useState(selectedIndex)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const listboxId = useId()
  const selectedOption = options[selectedIndex]

  useEffect(() => {
    function closeOnOutsideClick(event: PointerEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick)
  }, [])

  function selectOption(index: number) {
    const option = options[index]
    if (!option) return
    onChange(option.value)
    setActiveIndex(index)
    setOpen(false)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (!open) {
        setActiveIndex(selectedIndex)
        setOpen(true)
        return
      }
      setActiveIndex((index) => Math.min(options.length - 1, index + 1))
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) {
        setActiveIndex(selectedIndex)
        setOpen(true)
        return
      }
      setActiveIndex((index) => Math.max(0, index - 1))
    }

    if (event.key === 'Home' && open) {
      event.preventDefault()
      setActiveIndex(0)
    }

    if (event.key === 'End' && open) {
      event.preventDefault()
      setActiveIndex(options.length - 1)
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (open) selectOption(activeIndex)
      else setOpen(true)
    }

    if (event.key === 'Tab') setOpen(false)
    if (event.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className="custom-select" ref={wrapperRef}>
      <span className="custom-select-label" id={`${listboxId}-label`}>
        {label}
      </span>
      <Button
        type="button"
        className="custom-select-trigger"
        role="combobox"
        aria-labelledby={`${listboxId}-label`}
        aria-controls={open ? listboxId : undefined}
        aria-activedescendant={open ? listboxId + '-' + activeIndex : undefined}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => {
          setActiveIndex(selectedIndex)
          setOpen((valueOpen) => !valueOpen)
        }}
        onKeyDown={handleKeyDown}
      >
        <span>{selectedOption?.label ?? 'انتخاب کنید'}</span>
        <ChevronDown aria-hidden="true" />
      </Button>
      {open && (
        <div
          className="custom-select-list"
          id={listboxId}
          role="listbox"
          aria-labelledby={`${listboxId}-label`}
        >
          {options.map((option, index) => (
            <Button
              type="button"
              role="option"
              tabIndex={-1}
              id={listboxId + '-' + index}
              aria-selected={option.value === value}
              className={index === activeIndex ? 'is-active' : ''}
              key={option.value}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => selectOption(index)}
            >
              <span>{option.label}</span>
              {option.value === value && <Check aria-hidden="true" />}
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}
