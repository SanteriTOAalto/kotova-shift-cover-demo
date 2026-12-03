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

  it('has FI/EN copy for the delay-later fallback', () => {
    expect(getMessages('fi').delayShiftLater(60)).toBe('Siirrä myöhemmäksi (+60 min)')
    expect(getMessages('en').delayShiftLater(60)).toBe('Move later (+60 min)')
    expect(getMessages('fi').delayShiftHint).toMatch(/tunteja jäljellä/)
    expect(getMessages('en').delayShiftHint).toMatch(/hours left/)
  })

  it('has FI/EN recruiter blurb for purpose and stack', () => {
    expect(getMessages('fi').appPurpose).toMatch(/sairastuu/)
    expect(getMessages('en').appPurpose).toMatch(/sick/)
    expect(getMessages('fi').appPurpose).toMatch(/alueen ja vapaiden tuntien/)
    expect(getMessages('en').appPurpose).toMatch(/area and free hours/)
    expect(getMessages('fi').appPurpose).not.toMatch(/avain/)
    expect(getMessages('en').appPurpose).not.toMatch(/\bkey\b/)
    expect(getMessages('fi').appStack).toMatch(/Vite/)
    expect(getMessages('en').appStack).toMatch(/Vite/)
    expect(getMessages('fi').appStack).toMatch(/localStorage/)
    expect(getMessages('en').appStack).toMatch(/FI\/EN/)
  })
})
