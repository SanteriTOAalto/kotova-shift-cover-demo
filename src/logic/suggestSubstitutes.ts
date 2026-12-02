import type { Area, Cleaner, Shift, Site } from '../types'
import { findConflicts, type Conflict } from './findConflicts'
import { isWorked, shiftMinutes, toMinutes } from './schedule'

/** Same area outweighs any amount of remaining hours (a day is at most 24 h = 1440 min). */
const SAME_AREA_BONUS = 10000

/** Soft travel warning when the gap to an adjacent different-area shift is shorter than this. */
export const TIGHT_TRAVEL_GAP_MINUTES = 45

export type FitReason =
  | { code: 'free_at'; start: string; end: string }
  | { code: 'has_key'; siteId: string }
  | { code: 'no_key_needed' }
  | { code: 'same_area'; area: Area }
  | { code: 'different_area'; cleanerArea: Area; siteArea: Area }
  | { code: 'hours_left'; remainingMinutes: number }

/** Soft warnings: never invalidate a candidate or block assign. */
export type SoftWarning =
  | {
      code: 'tight_travel'
      gapMinutes: number
      fromArea: Area
      toArea: Area
    }
  | {
      code: 'not_usual_site'
      siteId: string
    }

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
  /** Soft cautions (e.g. tight travel). Empty when invalid or none apply. */
  warnings: SoftWarning[]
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
 * Soft warning when a previous/next same-day shift is in another area and the gap is short.
 * Same area never warns. Does not affect validity or ranking.
 */
export function findTightTravelWarnings(
  taken: Shift,
  otherShifts: Shift[],
  sites: Site[],
  gapLimitMinutes: number = TIGHT_TRAVEL_GAP_MINUTES,
): SoftWarning[] {
  const takenSite = sites.find((s) => s.id === taken.siteId)
  if (!takenSite) return []

  const takenStart = toMinutes(taken.start)
  const takenEnd = toMinutes(taken.end)
  const sameDay = otherShifts.filter(
    (s) => s.cleanerId === taken.cleanerId && s.date === taken.date && isWorked(s),
  )

  const previous = sameDay
    .filter((s) => toMinutes(s.end) <= takenStart)
    .sort((a, b) => toMinutes(b.end) - toMinutes(a.end))[0]
  const next = sameDay
    .filter((s) => toMinutes(s.start) >= takenEnd)
    .sort((a, b) => toMinutes(a.start) - toMinutes(b.start))[0]

  const warnings: SoftWarning[] = []

  if (previous) {
    const previousSite = sites.find((s) => s.id === previous.siteId)
    if (previousSite && previousSite.area !== takenSite.area) {
      const gapMinutes = takenStart - toMinutes(previous.end)
      if (gapMinutes < gapLimitMinutes) {
        warnings.push({
          code: 'tight_travel',
          gapMinutes,
          fromArea: previousSite.area,
          toArea: takenSite.area,
        })
      }
    }
  }

  if (next) {
    const nextSite = sites.find((s) => s.id === next.siteId)
    if (nextSite && nextSite.area !== takenSite.area) {
      const gapMinutes = toMinutes(next.start) - takenEnd
      if (gapMinutes < gapLimitMinutes) {
        warnings.push({
          code: 'tight_travel',
          gapMinutes,
          fromArea: takenSite.area,
          toArea: nextSite.area,
        })
      }
    }
  }

  return warnings
}

/**
 * Soft warning when the site needs a key the cleaner does not have (not a usual site).
 * Does not affect validity or ranking.
 */
export function findNotUsualSiteWarning(cleaner: Cleaner, site: Site): SoftWarning | null {
  if (site.requiresKey && !cleaner.keys.includes(site.id)) {
    return { code: 'not_usual_site', siteId: site.id }
  }
  return null
}

/**
 * Ranks every other cleaner as a substitute for the shift.
 *
 * A candidate is valid when they are free at that time and stay within maxHoursPerDay.
 * Missing a site key is a soft warning only (not a usual site). Valid candidates are ranked by:
 * same area first, then most remaining hours. Soft warnings never invalidate a candidate.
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
      const hasKey = cleaner.keys.includes(site.id)

      const keyReason: FitReason | null = !site.requiresKey
        ? { code: 'no_key_needed' }
        : hasKey
          ? { code: 'has_key', siteId: site.id }
          : null

      const reasons: FitReason[] = valid
        ? [
            { code: 'free_at', start: shift.start, end: shift.end },
            ...(keyReason ? [keyReason] : []),
            sameArea
              ? { code: 'same_area', area: site.area }
              : { code: 'different_area', cleanerArea: cleaner.area, siteArea: site.area },
            { code: 'hours_left', remainingMinutes },
          ]
        : []

      const warnings: SoftWarning[] = []
      if (valid) {
        warnings.push(...findTightTravelWarnings(taken, otherShifts, sites))
        const unusual = findNotUsualSiteWarning(cleaner, site)
        if (unusual) warnings.push(unusual)
      }

      return {
        cleanerId: cleaner.id,
        valid,
        score: (sameArea ? SAME_AREA_BONUS : 0) + remainingMinutes,
        sameArea,
        remainingMinutes,
        reasons,
        warnings,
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
