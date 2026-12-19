import { avatarOptions } from '../lib/avatars'
import { Image, Text } from './ui/layout'

export function ProfileAvatar({
  name,
  avatar,
  size,
}: {
  name: string
  avatar: string
  size: number
}) {
  const Icon = avatarOptions.find((option) => option.value === avatar)?.icon
  if (Icon) return <Icon size={size} strokeWidth={1.6} aria-hidden="true" />
  if (/^(https?:\/\/|data:image\/|\/)/i.test(avatar))
    return <Image src={avatar} alt={'آواتار ' + name} />
  return <Text>{name.slice(0, 1)}</Text>
}
