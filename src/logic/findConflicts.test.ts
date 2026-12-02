import { describe, expect, it } from 'vitest'
import { cleaners } from '../data/cleaners'
import { shifts } from '../data/shifts'
import { sites } from '../data/sites'
import type { Shift } from '../types'
import { findConflicts } from './findConflicts'

const extraShift = (overrides: Partial<Shift>): Shift => ({
  id: 'extra',
  siteId: 'itis',
  cleanerId: 'siivoaja2',
  date: '2026-12-07',
  start: '16:00',
  end: '17:30',
  status: 'planned',
  ...overrides,
})

const conflictsWith = (extra: Shift[]) => findConflicts([...shifts, ...extra], cleaners, sites)

describe('findConflicts', () => {
  it('finds nothing in the seed plan', () => {
    expect(findConflicts(shifts, cleaners, sites)).toEqual([])
  })

  it('does not treat back-to-back shifts as overlapping', () => {
    expect(conflictsWith([extraShift({ start: '13:30', end: '15:00' })])).toEqual([])
  })

  it('finds overlapping shifts', () => {
    const result = conflictsWith([extraShift({ start: '13:00', end: '14:30' })])
    expect(result).toHaveLength(1)
    expect(result[0]).toMatchObject({
      type: 'overlap',
      cleanerId: 'siivoaja2',
      shiftIds: ['shift-06', 'extra'],
    })
  })

  it('finds overtime over maxHoursPerDay', () => {
    const result = conflictsWith([extraShift({ start: '16:00', end: '18:00' })])
    expect(result).toHaveLength(1)
    expect(result[0]).toMatchObject({
      type: 'overtime',
      shiftIds: ['shift-05', 'shift-06', 'extra'],
      workedMinutes: 390,
      maxHoursPerDay: 6,
    })
  })

  it('allows exactly maxHoursPerDay', () => {
    expect(conflictsWith([extraShift({})])).toEqual([])
  })

  it('finds a missing key', () => {
    const result = conflictsWith([
      extraShift({ cleanerId: 'siivoaja4', siteId: 'sello', start: '14:00', end: '16:00' }),
    ])
    expect(result).toEqual([
      {
        type: 'missing_key',
        cleanerId: 'siivoaja4',
        shiftIds: ['extra'],
        siteId: 'sello',
      },
    ])
  })

  it('ignores uncovered shifts', () => {
    expect(
      conflictsWith([extraShift({ start: '13:00', end: '14:30', status: 'uncovered' })]),
    ).toEqual([])
  })
})
