import { createContext, useContext } from 'react'
import type { Line, Order, Status } from '../../lib/types'
import type { Shipping } from './orders'
export type CartValue = {
  cart: Line[]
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
