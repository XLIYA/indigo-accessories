import * as LayoutUI from './ui/layout'
import { Slider } from './ui/slider'
import { formatPrice } from '../lib/format'
import type { usePriceRange } from '../hooks/usePriceRange'
export function PriceRange({ range }: { range: ReturnType<typeof usePriceRange> }) {
  const { min, max, ceiling, change } = range
  const step = ceiling % 10000 === 0 ? 10000 : ceiling % 1000 === 0 ? 1000 : 1
  return (
    <LayoutUI.Box className="price-filter" role="group" aria-label="بازهٔ قیمت">
      <LayoutUI.Box className="price-values">
        <LayoutUI.Text>
          از <LayoutUI.Inline as="strong">{formatPrice(min)}</LayoutUI.Inline>
        </LayoutUI.Text>
        <LayoutUI.Text>
          تا <LayoutUI.Inline as="strong">{formatPrice(max)}</LayoutUI.Inline>
        </LayoutUI.Text>
      </LayoutUI.Box>
      <Slider
        dir="rtl"
        min={0}
        max={ceiling}
        step={step}
        value={[min, max]}
        thumbLabels={['حداقل قیمت', 'حداکثر قیمت']}
        formatValue={formatPrice}
        onValueChange={change}
      />
    </LayoutUI.Box>
  )
}
