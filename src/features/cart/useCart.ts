import type { Delivery } from '../checkout/delivery'
import { createContext, useContext } from 'react'
import type { Line, Order, Status } from '../../lib/types'
import type { Shipping } from './orders'
export type Draft = {
  info: Delivery
  point: [number, number] | null
  key: string
  id: string
  user: string
}
export type CartValue = {
  draft: Draft | null
  setDraft: (draft: Draft | null) => void
  cart: Line[]
  compare: string[]
  recent: string[]
  toggleCompare: (id: string) => void
  clear: () => void
  orders: Order[]
  loading: boolean
  error: boolean
  reload: () => void
  update: (line: Line) => void
  checkout: (info: Shipping, id: string) => Promise<boolean>
  change: (order: Order, status: Status) => Promise<void>
  busy: boolean
}
export const CartContext = createContext<CartValue | null>(null)
export function useCart() {
  return useContext(CartContext)!
}
