import type { AppRole, ProductSpec } from '../../lib/types'

export function canAccessAdmin(profile: { role: AppRole } | null): boolean {
  return profile?.role === 'admin'
}

export function addSpec(
  specs: ProductSpec[],
  nextSpec: ProductSpec,
): ProductSpec[] {
  if (!nextSpec.key.trim() || !nextSpec.value.trim()) return specs
  return [
    ...specs,
    { key: nextSpec.key.trim(), value: nextSpec.value.trim() },
  ]
}
