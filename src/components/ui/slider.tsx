// Adapted from https://ui.shadcn.com/r/styles/new-york-v4/slider.json

import * as React from 'react'

import { Slider as SliderPrimitive } from 'radix-ui'

function Slider({
  className,
  thumbLabels,
  formatValue,
  defaultValue,
  value,
  min = 0,
  max = 100,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root> & {
  thumbLabels?: string[]
  formatValue?: (value: number) => string
}) {
  const _values = React.useMemo(
    () =>
      Array.isArray(value)
        ? value
        : Array.isArray(defaultValue)
          ? defaultValue
          : [min, max],
    [value, defaultValue, min, max],
  )

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={className}
      {...props}
    >
      <SliderPrimitive.Track data-slot="slider-track">
        <SliderPrimitive.Range data-slot="slider-range" />
      </SliderPrimitive.Track>
      {Array.from({ length: _values.length }, (_, index) => (
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          aria-label={thumbLabels?.[index]}
          aria-valuetext={formatValue?.(_values[index])}
          key={index}
        />
      ))}
    </SliderPrimitive.Root>
  )
}

export { Slider }
