import { useContext } from 'react'
import { StoreContext, type StoreContextValue } from './store-context'

export function useStore(): StoreContextValue {
  const context = useContext(StoreContext)
  if (!context) {
    throw new Error('useStore must be used inside StoreProvider')
  }
  return context
}
