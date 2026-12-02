import { DEFAULT_LOCALE, type Locale } from './i18n/messages'
import { createInitialState, type DemoState } from './logic/demoState'

const STATE_KEY = 'kotova-demo-state-v1'
const LOGIN_KEY = 'kotova-demo-logged-in'
const LOCALE_KEY = 'kotova-demo-locale'

type SimpleStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

const isDemoState = (value: unknown): value is DemoState => {
  const state = value as DemoState | null
  return (
    typeof state === 'object' &&
    state !== null &&
    Array.isArray(state.shifts) &&
    Array.isArray(state.absentCleanerIds) &&
    typeof state.originalCleaners === 'object' &&
    state.originalCleaners !== null
  )
}

/** Returns the saved state, or fresh seed data if nothing valid is saved. */
export function loadState(storage: SimpleStorage): DemoState {
  try {
    const saved: unknown = JSON.parse(storage.getItem(STATE_KEY) ?? 'null')
    if (isDemoState(saved)) return saved
  } catch {
    // corrupt JSON: fall through to seed data
  }
  return createInitialState()
}

export const saveState = (storage: SimpleStorage, state: DemoState): void =>
  storage.setItem(STATE_KEY, JSON.stringify(state))

export const resetState = (storage: SimpleStorage): DemoState => {
  storage.removeItem(STATE_KEY)
  return createInitialState()
}

export const loadLoggedIn = (storage: SimpleStorage): boolean => storage.getItem(LOGIN_KEY) === 'yes'

export const saveLoggedIn = (storage: SimpleStorage, loggedIn: boolean): void => {
  if (loggedIn) storage.setItem(LOGIN_KEY, 'yes')
  else storage.removeItem(LOGIN_KEY)
}

export const loadLocale = (storage: SimpleStorage): Locale => {
  const saved = storage.getItem(LOCALE_KEY)
  return saved === 'en' || saved === 'fi' ? saved : DEFAULT_LOCALE
}

export const saveLocale = (storage: SimpleStorage, locale: Locale): void =>
  storage.setItem(LOCALE_KEY, locale)
