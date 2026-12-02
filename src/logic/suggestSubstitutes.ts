import type { Area, Cleaner, Shift, Site } from '../types'
import { findConflicts, type Conflict } from './findConflicts'
import { isWorked, shiftMinutes } from './schedule'

/** Same area outweighs any amount of remaining hours (a day is at most 24 h = 1440 min). */
const SAME_AREA_BONUS = 10000

export type FitReason =
  | { code: 'free_at'; start: string; end: string }
  | { code: 'has_key'; siteId: string }
  | { code: 'no_key_needed' }
  | { code: 'same_area'; area: Area }
  | { code: 'different_area'; cleanerArea: Area; siteArea: Area }
  | { code: 'hours_left'; remainingMinutes: number }

export interface Suggestion {
  cleanerId: string
  /** True when taking the shift breaks no rule. */
  valid: boolean
  /** Higher is better. Only meaningful for valid suggestions. */
  score: number
  sameArea: boolean
  /** Minutes the cleaner would have left of the daily limit after taking the shift. */
  remainingMinutes: number
  /** Structured reasons when valid. */
  reasons: FitReason[]
  /** Structured conflicts when invalid. */
  conflicts: Conflict[]
}

export interface SubstituteResult {
  shiftId: string
  siteId: string
  start: string
  end: string
  /** Best first: valid suggestions by score, then invalid ones with the fewest conflicts. */
  suggestions: Suggestion[]
  hasSuitable: boolean
}

/**
 * Ranks every other cleaner as a substitute for the shift.
 *
 * A candidate is valid when they have the key (if required), are free at that time and stay within
 * maxHoursPerDay. Valid candidates are ranked by: same area first, then most remaining hours.
 */
export function suggestSubstitutes(
  shift: Shift,
  shifts: Shift[],
  cleaners: Cleaner[],
  sites: Site[],
): SubstituteResult {
  const site = sites.find((s) => s.id === shift.siteId)
  if (!site) throw new Error(`Unknown site: ${shift.siteId}`)

  const otherShifts = shifts.filter((s) => s.id !== shift.id)

  const suggestions = cleaners
    .filter((cleaner) => cleaner.id !== shift.cleanerId)
    .map((cleaner): Suggestion => {
      const taken: Shift = { ...shift, cleanerId: cleaner.id, status: 'planned' }
      const conflicts = findConflicts([...otherShifts, taken], [cleaner], sites).filter((c) =>
        c.shiftIds.includes(shift.id),
      )

      const workedMinutes = [...otherShifts, taken]
        .filter((s) => s.cleanerId === cleaner.id && s.date === shift.date && isWorked(s))
        .reduce((sum, s) => sum + shiftMinutes(s), 0)
      const remainingMinutes = cleaner.maxHoursPerDay * 60 - workedMinutes
      const sameArea = cleaner.area === site.area
      const valid = conflicts.length === 0

      const reasons: FitReason[] = valid
        ? [
            { code: 'free_at', start: shift.start, end: shift.end },
            site.requiresKey ? { code: 'has_key', siteId: site.id } : { code: 'no_key_needed' },
            sameArea
              ? { code: 'same_area', area: site.area }
              : { code: 'different_area', cleanerArea: cleaner.area, siteArea: site.area },
            { code: 'hours_left', remainingMinutes },
          ]
        : []

      return {
        cleanerId: cleaner.id,
        valid,
        score: (sameArea ? SAME_AREA_BONUS : 0) + remainingMinutes,
        sameArea,
        remainingMinutes,
        reasons,
        conflicts,
      }
    })
    .sort((a, b) => {
      if (a.valid !== b.valid) return a.valid ? -1 : 1
      if (!a.valid && a.conflicts.length !== b.conflicts.length) {
        return a.conflicts.length - b.conflicts.length
      }
      return b.score - a.score || a.cleanerId.localeCompare(b.cleanerId)
    })

  return {
    shiftId: shift.id,
    siteId: site.id,
    start: shift.start,
    end: shift.end,
    suggestions,
    hasSuitable: suggestions.some((s) => s.valid),
  }
}
