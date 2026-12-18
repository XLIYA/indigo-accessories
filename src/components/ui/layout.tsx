import { Primitive } from '@radix-ui/react-primitive'
import type { ComponentProps } from 'react'

export { Box, Text, Paragraph, Navigation, Anchor } from './primitives'
export const LineBreak = () => <br />
export const ColorSwatch = ({ color }: { color: string }) => (
  <i aria-hidden style={{ background: color }} />
)

export function Form(props: ComponentProps<'form'>) {
  return <Primitive.form noValidate data-slot="form" {...props} />
}
export function Image({ alt, ...props }: ComponentProps<'img'> & { alt: string }) {
  return <Primitive.img decoding="async" alt={alt} {...props} />
}
export function Heading({
  as: Tag,
  ...props
}: ComponentProps<'h1'> & { as: 'h1' | 'h2' | 'h3' }) {
  return <Tag data-slot="heading" {...props} />
}
type RegionTag = 'section' | 'aside' | 'main' | 'header' | 'footer' | 'dl' | 'dt' | 'dd'
export function Region({
  as: Tag,
  ...props
}: Omit<ComponentProps<'section'>, 'ref'> & { as: RegionTag }) {
  return <Tag {...props} />
}
export function Inline({
  as: Tag,
  ...props
}: ComponentProps<'span'> & { as: 'strong' | 'bdi' | 'small' | 'b' }) {
  return <Tag {...props} />
}
export function Timestamp(props: ComponentProps<'time'>) {
  return <time {...props} />
}
