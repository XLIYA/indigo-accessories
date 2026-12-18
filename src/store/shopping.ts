import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Line, Product } from '../lib/types'
import { same, available } from '../features/cart/orders'

export const lifetime = 24 * 60 * 60 * 1000
export const storageKey = 'indigo:shopping:v2'
export interface BasketLine extends Line {
  expiresAt: number
}
export interface Shopping {
  items: BasketLine[]
  compare: string[]
  settled: string[]
  recent: string[]
}
const empty: Shopping = { items: [], compare: [], settled: [], recent: [] }
function ids(values: unknown, limit: number) {
  return Array.isArray(values)
    ? [...new Set(values.filter((v): v is string => typeof v === 'string'))].slice(0, limit)
    : []
}
export function parseShopping(raw: string | null, now: number): Shopping {
  try {
    const saved = JSON.parse(raw || '{}')
    const rows = Array.isArray(saved) ? saved : saved.items
    const items: BasketLine[] = []
    for (const row of Array.isArray(rows) ? rows : []) {
      if (
        !row ||
        typeof row.id !== 'string' ||
        typeof row.color !== 'string' ||
        !Number.isSafeInteger(row.quantity) ||
        row.quantity < 1 ||
        items.some((x) => same(x, row))
      )
        continue
      const expiresAt = row.expiresAt ?? now + lifetime
      if (Number.isFinite(expiresAt) && expiresAt > now)
        items.push({ id: row.id, color: row.color, quantity: row.quantity, expiresAt })
    }
    return {
      items: items.slice(0, 100),
      compare: ids(saved.compare, 3),
      recent: ids(saved.recent, 8),
      settled: ids(saved.settled, 100),
    }
  } catch {
    return empty
  }
}
const slice = createSlice({
  name: 'shopping',
  initialState: empty,
  reducers: {
    hydrate: (_, action: PayloadAction<Shopping>) => action.payload,
    update(
      state,
      {
        payload: { line, max, now },
      }: PayloadAction<{ line: Line; max: number; now: number }>,
    ) {
      if (
        !Number.isSafeInteger(line.quantity) ||
        !Number.isSafeInteger(max) ||
        line.quantity < 0
      )
        return
      const index = state.items.findIndex((l) => same(l, line)),
        quantity = Math.min(line.quantity, max)
      if (quantity <= 0) {
        if (index >= 0) state.items.splice(index, 1)
        return
      }
      const item = { id: line.id, color: line.color, quantity, expiresAt: now + lifetime }
      if (index >= 0) state.items[index] = item
      else if (state.items.length < 100) state.items.push(item)
    },
    sync(state, { payload }: PayloadAction<Product[]>) {
      state.items = state.items.filter((l) => {
        const p = payload.find((p) => p.id === l.id)
        l.quantity = Math.min(l.quantity, p ? available(p, l.color) : 0)
        return l.quantity > 0
      })
      state.compare = state.compare.filter((id) => payload.some((p) => p.id === id))
    },
    expire(state, { payload }: PayloadAction<number>) {
      if (state.items.some((l) => l.expiresAt <= payload))
        state.items = state.items.filter((l) => l.expiresAt > payload)
    },
    settle(state, { payload }: PayloadAction<{ id: string; items: Line[] }>) {
      if (state.settled.includes(payload.id)) return
      for (const row of state.items)
        row.quantity -= payload.items.find((l) => same(row, l))?.quantity ?? 0
      state.items = state.items.filter((row) => row.quantity > 0)
      state.settled = [payload.id, ...state.settled].slice(0, 100)
    },
    clear(state) {
      state.items = []
    },
    toggleCompare(state, { payload: id }: PayloadAction<string>) {
      if (state.compare.includes(id)) state.compare = state.compare.filter((x) => x !== id)
      else if (state.compare.length < 3) state.compare.push(id)
    },
    viewed(state, { payload: id }: PayloadAction<string>) {
      state.recent = [id, ...state.recent.filter((x) => x !== id)].slice(0, 8)
    },
  },
})
export const basket = slice.actions
export const shoppingReducer = slice.reducer
export function makeStore() {
  let initial = empty
  try {
    initial = parseShopping(
      localStorage.getItem(storageKey) ?? sessionStorage.getItem('indigo-cart'),
      Date.now(),
    )
  } catch {
    /* restricted storage */
  }
  return configureStore({
    reducer: { shopping: slice.reducer },
    preloadedState: { shopping: initial },
  })
}
export type RootState = ReturnType<ReturnType<typeof makeStore>['getState']>
