export function getGreeting(hour: number, name: string): string {
  if (hour < 12) return `صبح بخیر ${name}`
  if (hour < 18) return `ظهر بخیر ${name}`
  return `شب بخیر ${name}`
}

export function getBrowserGreeting(name: string): string {
  return getGreeting(new Date().getHours(), name)
}
