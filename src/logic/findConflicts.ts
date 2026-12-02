import type { Cleaner, Shift, Site } from '../types'
import { isWorked, shiftMinutes, shiftsOverlap } from './schedule'

export type ConflictType = Conflict['type']

export type Conflict =
  | {
      type: 'missing_key'
      cleanerId: string
      shiftIds: string[]
      siteId: string
    }
  | {
      type: 'overlap'
      cleanerId: string
      shiftIds: string[]
      ranges: [{ start: string; end: string }, { start: string; end: string }]
    }
  | {
      type: 'overtime'
      cleanerId: string
      shiftIds: string[]
      workedMinutes: number
      maxHoursPerDay: number
    }

/** Finds every rule violation in the given shifts. Uncovered shifts are ignored. */
export function findConflicts(
  shifts: Shift[],
  cleaners: Cleaner[],
  sites: Site[],
): Conflict[] {
  const conflicts: Conflict[] = []

  for (const cleaner of cleaners) {
    const own = shifts.filter((s) => s.cleanerId === cleaner.id && isWorked(s))

    for (const shift of own) {
      const site = sites.find((s) => s.id === shift.siteId)
      if (!site) continue

      if (site.requiresKey && !cleaner.keys.includes(site.id)) {
        conflicts.push({
          type: 'missing_key',
          cleanerId: cleaner.id,
          shiftIds: [shift.id],
          siteId: site.id,
        })
      }
    }

    for (let i = 0; i < own.length; i++) {
      for (let j = i + 1; j < own.length; j++) {
        if (shiftsOverlap(own[i], own[j])) {
          conflicts.push({
            type: 'overlap',
            cleanerId: cleaner.id,
            shiftIds: [own[i].id, own[j].id],
            ranges: [
              { start: own[i].start, end: own[i].end },
              { start: own[j].start, end: own[j].end },
            ],
          })
        }
      }
    }

    const dates = [...new Set(own.map((s) => s.date))]
    for (const date of dates) {
      const dayShifts = own.filter((s) => s.date === date)
      const workedMinutes = dayShifts.reduce((sum, s) => sum + shiftMinutes(s), 0)
      if (workedMinutes > cleaner.maxHoursPerDay * 60) {
        conflicts.push({
          type: 'overtime',
          cleanerId: cleaner.id,
          shiftIds: dayShifts.map((s) => s.id),
          workedMinutes,
          maxHoursPerDay: cleaner.maxHoursPerDay,
        })
      }
    }
  }

  return conflicts
}
