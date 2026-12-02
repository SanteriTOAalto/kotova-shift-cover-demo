import { describe, expect, it } from 'vitest'
import { createInitialState, markCleanerAbsent } from './logic/demoState'
import {
  loadLocale,
  loadLoggedIn,
  loadState,
  resetState,
  saveLocale,
  saveLoggedIn,
  saveState,
} from './storage'

const fakeStorage = () => {
  const data = new Map<string, string>()
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  }
}

describe('storage', () => {
  it('returns seed data when nothing is saved', () => {
    expect(loadState(fakeStorage())).toEqual(createInitialState())
  })

  it('saves and loads state', () => {
    const storage = fakeStorage()
    const changed = markCleanerAbsent(createInitialState(), 'siivoaja2')
    saveState(storage, changed)
    expect(loadState(storage)).toEqual(changed)
  })

  it('falls back to seed data for corrupt or wrong-shaped data', () => {
    const storage = fakeStorage()
    storage.setItem('kotova-demo-state-v1', '{not json')
    expect(loadState(storage)).toEqual(createInitialState())
    storage.setItem('kotova-demo-state-v1', '{"shifts": 5}')
    expect(loadState(storage)).toEqual(createInitialState())
  })

  it('reset clears the saved state', () => {
    const storage = fakeStorage()
    saveState(storage, markCleanerAbsent(createInitialState(), 'siivoaja2'))
    expect(resetState(storage)).toEqual(createInitialState())
    expect(loadState(storage)).toEqual(createInitialState())
  })

  it('remembers the login', () => {
    const storage = fakeStorage()
    expect(loadLoggedIn(storage)).toBe(false)
    saveLoggedIn(storage, true)
    expect(loadLoggedIn(storage)).toBe(true)
    saveLoggedIn(storage, false)
    expect(loadLoggedIn(storage)).toBe(false)
  })

  it('defaults to Finnish and remembers the locale', () => {
    const storage = fakeStorage()
    expect(loadLocale(storage)).toBe('fi')
    saveLocale(storage, 'en')
    expect(loadLocale(storage)).toBe('en')
  })
})
