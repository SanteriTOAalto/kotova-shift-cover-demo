import { describe, expect, it } from 'vitest'
import { formatDate, getMessages } from './messages'

describe('i18n messages', () => {
  it('has the demo title in both locales', () => {
    expect(getMessages('fi').appTitle).toBe('Kotova shift cover demo')
    expect(getMessages('en').appTitle).toBe('Kotova shift cover demo')
  })

  it('has Finnish and English status labels', () => {
    expect(getMessages('fi').statusLabels.uncovered).toBe('Kattamatta')
    expect(getMessages('en').statusLabels.uncovered).toBe('Uncovered')
  })

  it('formats dates per locale', () => {
    expect(formatDate('2026-12-07', 'fi')).toBe('7.12.2026')
    expect(formatDate('2026-12-07', 'en')).toBe('7 Dec 2026')
  })
})
