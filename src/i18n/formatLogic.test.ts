import { describe, expect, it } from 'vitest'
import type { Conflict } from '../logic/findConflicts'
import type { FitReason, SubstituteResult } from '../logic/suggestSubstitutes'
import { formatConflict, formatFitReason, formatSoftWarning, formatSubstituteSummary } from './formatLogic'
import { getMessages } from './messages'

const t = getMessages('fi')

describe('formatLogic (fi)', () => {
  it('formats overlap and overtime', () => {
    const overlap: Conflict = {
      type: 'overlap',
      cleanerId: 'siivoaja3',
      shiftIds: ['a', 'b'],
      ranges: [
        { start: '13:00', end: '15:00' },
        { start: '13:30', end: '15:00' },
      ],
    }
    expect(formatConflict(overlap, 'Siivoaja3', t)).toContain('päällekkäin')

    const overtime: Conflict = {
      type: 'overtime',
      cleanerId: 'siivoaja2',
      shiftIds: ['a'],
      workedMinutes: 390,
      maxHoursPerDay: 6,
    }
    expect(formatConflict(overtime, 'Siivoaja2', t)).toContain('ylittää')
  })

  it('formats fit reasons', () => {
    const reasons: FitReason[] = [
      { code: 'free_at', start: '13:30', end: '15:00' },
      { code: 'same_area', area: 'Helsinki' },
      { code: 'no_key_needed' },
    ]
    const text = reasons.map((r) => formatFitReason(r, 'Forum', t)).join(' ')
    expect(text).toContain('Vapaa klo 13:30–15:00')
    expect(text).toContain('Sama alue (Helsinki)')
  })

  it('formats tight_travel soft warning', () => {
    const text = formatSoftWarning(
      { code: 'tight_travel', gapMinutes: 30, fromArea: 'Helsinki', toArea: 'Espoo' },
      'Kamppi Keskus',
      t,
    )
    expect(text).toContain('Tiukka siirtymä')
    expect(text).toContain('30')
    expect(getMessages('en').tightTravel(30, 'Helsinki', 'Espoo')).toContain('Tight travel')
  })

  it('formats not_usual_site soft warning', () => {
    const text = formatSoftWarning({ code: 'not_usual_site', siteId: 'kamppi' }, 'Kamppi Keskus', t)
    expect(text).toContain('Ei vakio kohde')
    expect(text).toContain('Kamppi Keskus')
    expect(getMessages('en').notUsualSite('Kamppi Keskus')).toContain('Not a usual site')
  })

  it('formats the no-substitute summary', () => {
    const result: SubstituteResult = {
      shiftId: 'shift-14',
      siteId: 'flamingo',
      start: '11:30',
      end: '15:00',
      suggestions: [],
      hasSuitable: false,
    }
    expect(formatSubstituteSummary(result, 'Flamingo', t)).toContain('Ei sopivaa sijaista')
    expect(formatSubstituteSummary(result, 'Flamingo', t)).toContain('Flamingo')
  })
})
