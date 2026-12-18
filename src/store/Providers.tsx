import { useEffect, useState, type PropsWithChildren } from 'react'
import { Provider } from 'react-redux'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { basket, makeStore, parseShopping, storageKey } from './shopping'

export function Providers({ children }: PropsWithChildren) {
  const [store] = useState(makeStore)
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: 1, staleTime: 30_000, refetchOnWindowFocus: false },
          mutations: { retry: false },
        },
      }),
  )
  useEffect(() => {
    let previous = store.getState().shopping
    function save() {
      try {
        localStorage.setItem(storageKey, JSON.stringify(previous))
        sessionStorage.removeItem('indigo-cart')
      } catch {
        /* in-memory fallback */
      }
    }
    save()
    const stop = store.subscribe(() => {
      const state = store.getState().shopping
      if (previous !== state) {
        previous = state
        save()
      }
    })
    function receive(e: StorageEvent) {
      if (e.key !== storageKey) return
      previous = parseShopping(e.newValue, Date.now())
      store.dispatch(basket.hydrate(previous))
    }
    function expire() {
      store.dispatch(basket.expire(Date.now()))
    }
    window.addEventListener('storage', receive)
    window.addEventListener('focus', expire)
    const timer = setInterval(expire, 60_000)
    return () => {
      stop()
      window.removeEventListener('storage', receive)
      window.removeEventListener('focus', expire)
      clearInterval(timer)
    }
  }, [store])
  return (
    <Provider store={store}>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </Provider>
  )
}
