import { describe, expect, it } from 'vitest'
import { absenceScenarios } from './scenarios'
import { cleaners } from './cleaners'
import { shifts } from './shifts'
import { sites } from './sites'

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

const findCleaner = (id: string) => cleaners.find((c) => c.id === id)!
const findSite = (id: string) => sites.find((s) => s.id === id)!

describe('seed data', () => {
  it('has 8 cleaners and 15 sites with unique ids', () => {
    expect(cleaners).toHaveLength(8)
    expect(sites).toHaveLength(15)
    expect(new Set(cleaners.map((c) => c.id)).size).toBe(cleaners.length)
    expect(new Set(sites.map((s) => s.id)).size).toBe(sites.length)
    expect(new Set(shifts.map((s) => s.id)).size).toBe(shifts.length)
  })

  it('names cleaners Siivoaja1, Siivoaja2, ...', () => {
    expect(cleaners.map((c) => c.name)).toEqual(
      cleaners.map((_, index) => `Siivoaja${index + 1}`),
    )
  })

  it('uses demo date 2026-12-07', async () => {
    const { SEED_DATE } = await import('./shifts')
    expect(SEED_DATE).toBe('2026-12-07')
    expect(shifts.every((s) => s.date === '2026-12-07')).toBe(true)
  })

  it('references only existing cleaners, sites and keys', () => {
    const siteIds = new Set(sites.map((s) => s.id))
    for (const cleaner of cleaners) {
      for (const key of cleaner.keys) expect(siteIds.has(key)).toBe(true)
    }
    for (const shift of shifts) {
      expect(siteIds.has(shift.siteId)).toBe(true)
      expect(cleaners.some((c) => c.id === shift.cleanerId)).toBe(true)
    }
  })

  it('starts with planned shifts only (no pre-marked done)', () => {
    expect(shifts.every((s) => s.status === 'planned')).toBe(true)
  })

  it('shift length matches the site duration', () => {
    for (const shift of shifts) {
      const length = toMinutes(shift.end) - toMinutes(shift.start)
      expect(length, shift.id).toBe(findSite(shift.siteId).durationMinutes)
    }
  })

  it('baseline plan is valid: keys, no overlaps, hours within limit', () => {
    for (const cleaner of cleaners) {
      const own = shifts
        .filter((s) => s.cleanerId === cleaner.id)
        .sort((a, b) => toMinutes(a.start) - toMinutes(b.start))

      let totalMinutes = 0
      own.forEach((shift, index) => {
        const site = findSite(shift.siteId)
        if (site.requiresKey) expect(cleaner.keys, shift.id).toContain(site.id)
        if (index > 0) {
          expect(toMinutes(own[index - 1].end), shift.id).toBeLessThanOrEqual(
            toMinutes(shift.start),
          )
        }
        totalMinutes += site.durationMinutes
      })
      expect(totalMinutes / 60, cleaner.id).toBeLessThanOrEqual(cleaner.maxHoursPerDay)
    }
  })

  it('has absence scenarios that point to real planned shifts', () => {
    for (const scenario of absenceScenarios) {
      for (const [shiftId, substitutes] of Object.entries(scenario.validSubstitutes)) {
        const shift = shifts.find((s) => s.id === shiftId)!
        expect(shift.cleanerId).toBe(scenario.absentCleanerId)
        expect(shift.status).toBe('planned')
        for (const id of substitutes) expect(findCleaner(id)).toBeDefined()
      }
    }
  })

  it('includes one shift with no valid substitute', () => {
    const empty = absenceScenarios.flatMap((s) =>
      Object.entries(s.validSubstitutes).filter(([, ids]) => ids.length === 0),
    )
    expect(empty.map(([shiftId]) => shiftId)).toEqual(['shift-14'])
  })
})
