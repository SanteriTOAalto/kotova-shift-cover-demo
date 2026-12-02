import { describe, expect, it } from 'vitest'
import { cleaners } from '../data/cleaners'
import { absenceScenarios } from '../data/scenarios'
import { shifts } from '../data/shifts'
import { sites } from '../data/sites'
import type { Shift } from '../types'
import {
  findNotUsualSiteWarning,
  findTightTravelWarnings,
  suggestSubstitutes,
  TIGHT_TRAVEL_GAP_MINUTES,
} from './suggestSubstitutes'

const getShift = (id: string) => shifts.find((s) => s.id === id)!
const suggest = (shiftId: string, allShifts: Shift[] = shifts) =>
  suggestSubstitutes(allShifts.find((s) => s.id === shiftId)!, allShifts, cleaners, sites)
const validIds = (shiftId: string, allShifts: Shift[] = shifts) =>
  suggest(shiftId, allShifts)
    .suggestions.filter((s) => s.valid)
    .map((s) => s.cleanerId)

describe('suggestSubstitutes: seed scenarios', () => {
  for (const scenario of absenceScenarios) {
    for (const [shiftId, expected] of Object.entries(scenario.validSubstitutes)) {
      it(`${shiftId} (${scenario.absentCleanerId} absent) has valid substitutes: ${expected.join(', ') || 'none'}`, () => {
        expect([...validIds(shiftId)].sort()).toEqual([...expected].sort())
      })
    }
  }

  it('never suggests the absent cleaner and lists every other cleaner', () => {
    const { suggestions } = suggest('shift-02')
    expect(suggestions).toHaveLength(cleaners.length - 1)
    expect(suggestions.map((s) => s.cleanerId)).not.toContain('siivoaja1')
  })
})

describe('suggestSubstitutes: ranking', () => {
  it('ranks valid candidates before invalid ones', () => {
    const flags = suggest('shift-02').suggestions.map((s) => s.valid)
    expect(flags).toEqual([...flags].sort((a, b) => Number(b) - Number(a)))
  })

  it('prefers the same area, then more remaining hours', () => {
    const [first, second, third, fourth] = suggest('shift-02').suggestions
    expect(first).toMatchObject({ cleanerId: 'siivoaja7', sameArea: true, remainingMinutes: 270 })
    expect(second).toMatchObject({ cleanerId: 'siivoaja8', remainingMinutes: 240 })
    expect(third).toMatchObject({ cleanerId: 'siivoaja3', remainingMinutes: 120 })
    expect(fourth).toMatchObject({ cleanerId: 'siivoaja6', remainingMinutes: 120 })
  })

  it('prefers the same area over more remaining hours on Forum', () => {
    const [first, second] = suggest('shift-04').suggestions
    expect(first).toMatchObject({ cleanerId: 'siivoaja2', sameArea: true, remainingMinutes: 0 })
    expect(second).toMatchObject({ cleanerId: 'siivoaja4', sameArea: false, remainingMinutes: 90 })
  })

  it('returns structured fit reasons without locale strings', () => {
    const [best] = suggest('shift-04').suggestions
    expect(best.conflicts).toEqual([])
    expect(best.reasons).toEqual(
      expect.arrayContaining([
        { code: 'same_area', area: 'Helsinki' },
        { code: 'free_at', start: '13:30', end: '15:00' },
        { code: 'no_key_needed' },
      ]),
    )
  })
})

describe('suggestSubstitutes: conflicts', () => {
  it('reports overlap as structured conflict', () => {
    const siivoaja3 = suggest('shift-04').suggestions.find((s) => s.cleanerId === 'siivoaja3')!
    expect(siivoaja3.valid).toBe(false)
    expect(siivoaja3.conflicts.some((c) => c.type === 'overlap')).toBe(true)
  })

  it('reports overtime as structured conflict', () => {
    const extra: Shift = {
      id: 'extra',
      siteId: 'itis',
      cleanerId: 'siivoaja2',
      date: '2026-12-07',
      start: '16:00',
      end: '17:30',
      status: 'planned',
    }
    const result = suggest('shift-04', [...shifts, extra])
    const siivoaja2 = result.suggestions.find((s) => s.cleanerId === 'siivoaja2')!
    expect(siivoaja2.valid).toBe(false)
    expect(siivoaja2.conflicts.some((c) => c.type === 'overtime')).toBe(true)
    expect(validIds('shift-04', [...shifts, extra])).toEqual(['siivoaja4'])
  })

  it('keeps overlap conflicts when key is no longer a hard gate', () => {
    const siivoaja2 = suggest('shift-03').suggestions.find((s) => s.cleanerId === 'siivoaja2')!
    const siivoaja3 = suggest('shift-03').suggestions.find((s) => s.cleanerId === 'siivoaja3')!
    expect(siivoaja2.valid).toBe(false)
    expect(siivoaja2.conflicts.some((c) => c.type === 'overlap')).toBe(true)
    expect(siivoaja3.valid).toBe(false)
    expect(siivoaja3.conflicts.some((c) => c.type === 'overlap')).toBe(true)
  })
})

describe('suggestSubstitutes: no substitute', () => {
  it('marks Flamingo as having no suitable substitute', () => {
    const result = suggest('shift-14')
    expect(result.hasSuitable).toBe(false)
    expect(result.siteId).toBe('flamingo')
    expect(result.suggestions.every((s) => !s.valid)).toBe(true)
  })

  it('keeps overlap near misses as conflicts without a key gate', () => {
    const { suggestions } = suggest('shift-14')
    const siivoaja3 = suggestions.find((s) => s.cleanerId === 'siivoaja3')!
    const siivoaja6 = suggestions.find((s) => s.cleanerId === 'siivoaja6')!
    expect(siivoaja3.conflicts.some((c) => c.type === 'overlap')).toBe(true)
    expect(siivoaja6.conflicts.some((c) => c.type === 'overlap')).toBe(true)
  })

  it('still works when the shift is already marked uncovered', () => {
    const uncovered = shifts.map((s) =>
      s.id === 'shift-02' ? { ...s, status: 'uncovered' as const } : s,
    )
    expect(validIds('shift-02', uncovered).sort()).toEqual([
      'siivoaja3',
      'siivoaja6',
      'siivoaja7',
      'siivoaja8',
    ])
    expect(getShift('shift-02').status).toBe('planned')
  })
})


describe('suggestSubstitutes: soft warnings', () => {
  it('adds tight_travel for a short cross-area gap without invalidating', () => {
    // Kamppi ends 10:00 (Helsinki); siivoaja3 next is Sello 10:30 (Espoo) -> 30 min.
    const siivoaja3 = suggest('shift-02').suggestions.find((s) => s.cleanerId === 'siivoaja3')!
    expect(siivoaja3.valid).toBe(true)
    expect(siivoaja3.warnings).toEqual([
      { code: 'tight_travel', gapMinutes: 30, fromArea: 'Helsinki', toArea: 'Espoo' },
    ])
  })

  it('does not warn for a short gap in the same area', () => {
    // Forum starts 13:30; siivoaja2 previous is Itis ending 13:30 (both Helsinki).
    const siivoaja2 = suggest('shift-04').suggestions.find((s) => s.cleanerId === 'siivoaja2')!
    expect(siivoaja2.valid).toBe(true)
    expect(siivoaja2.warnings).toEqual([])
  })

  it(`warns only when the cross-area gap is under ${TIGHT_TRAVEL_GAP_MINUTES} minutes`, () => {
    const taken: Shift = {
      id: 'taken',
      siteId: 'kamppi',
      cleanerId: 'siivoaja3',
      date: '2026-12-07',
      start: '08:00',
      end: '10:00',
      status: 'planned',
    }
    const nextAt = (start: string): Shift => ({
      id: 'next',
      siteId: 'sello',
      cleanerId: 'siivoaja3',
      date: '2026-12-07',
      start,
      end: '12:00',
      status: 'planned',
    })

    expect(findTightTravelWarnings(taken, [nextAt('10:44')], sites)).toHaveLength(1)
    expect(findTightTravelWarnings(taken, [nextAt('10:45')], sites)).toEqual([])
  })

  it('adds not_usual_site when a valid substitute lacks the site key', () => {
    const siivoaja8 = suggest('shift-02').suggestions.find((s) => s.cleanerId === 'siivoaja8')!
    expect(siivoaja8.valid).toBe(true)
    expect(siivoaja8.warnings).toContainEqual({ code: 'not_usual_site', siteId: 'kamppi' })
    expect(siivoaja8.reasons.some((r) => r.code === 'has_key')).toBe(false)
  })

  it('does not warn not_usual_site when the cleaner has the key', () => {
    const siivoaja7 = suggest('shift-02').suggestions.find((s) => s.cleanerId === 'siivoaja7')!
    expect(siivoaja7.valid).toBe(true)
    expect(siivoaja7.warnings.some((w) => w.code === 'not_usual_site')).toBe(false)
    expect(siivoaja7.reasons).toContainEqual({ code: 'has_key', siteId: 'kamppi' })
  })

  it('does not warn not_usual_site when the site does not require a key', () => {
    const site = sites.find((s) => s.id === 'forum')!
    const cleaner = cleaners.find((c) => c.id === 'siivoaja4')!
    expect(findNotUsualSiteWarning(cleaner, site)).toBeNull()
  })
})
