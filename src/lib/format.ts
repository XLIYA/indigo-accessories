const priceFormatter = new Intl.NumberFormat('fa-IR', {
  maximumFractionDigits: 0,
})

export function formatPrice(amount: number): string {
  return `${priceFormatter.format(amount)} تومان`
}

export function formatNumber(value: number): string {
  return priceFormatter.format(value)
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat('fa-IR', {
    dateStyle: 'medium',
  }).format(new Date(value))
}
