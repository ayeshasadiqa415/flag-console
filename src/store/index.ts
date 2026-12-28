import { configureStore } from '@reduxjs/toolkit'
import { useDispatch, useSelector } from 'react-redux'
import flagsReducer, { initialFlagsState, type FlagsState } from './flagsSlice'

const STORAGE_KEY = 'flag-console/v1'

function load(): FlagsState {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (Array.isArray(saved?.flags) && Array.isArray(saved?.history)) return saved
  } catch {
    // Unreadable or blocked storage: start from the sample data.
  }
  return initialFlagsState
}

export function createStore(preloaded: FlagsState = initialFlagsState) {
  return configureStore({ reducer: { flags: flagsReducer }, preloadedState: { flags: preloaded } })
}

export function createPersistentStore() {
  const store = createStore(load())
  let saved = store.getState().flags
  store.subscribe(() => {
    const current = store.getState().flags
    if (current === saved) return
    saved = current
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(current))
    } catch {
      // The console still works without storage; changes last until the page is closed.
    }
  })
  return store
}

export type AppStore = ReturnType<typeof createStore>
export type RootState = ReturnType<AppStore['getState']>
export const useAppDispatch = useDispatch.withTypes<AppStore['dispatch']>()
export const useAppSelector = useSelector.withTypes<RootState>()
