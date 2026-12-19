import { Flower, Heart, Moon, Sparkle } from 'lucide-react'

export const avatarOptions = [
  { value: 'lucide:sparkle', icon: Sparkle, label: 'ستاره', color: 'pink', legacy: '✦' },
  { value: 'lucide:moon', icon: Moon, label: 'ماه', color: 'periwinkle', legacy: '☾' },
  { value: 'lucide:heart', icon: Heart, label: 'قلب', color: 'lime', legacy: '♡' },
  { value: 'lucide:flower', icon: Flower, label: 'گل', color: 'ink', legacy: '✿' },
] as const

// Early profiles stored the avatar as a prefix in display_name.
export function readIdentity(name: string, avatar?: string | null) {
  const legacy = avatarOptions.find((option) => name.startsWith(option.legacy + ' '))
  return {
    displayName: legacy ? name.slice(legacy.legacy.length).trimStart() : name,
    avatarUrl: avatar || legacy?.value || '',
  }
}
