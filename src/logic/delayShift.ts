import type { Cleaner, Shift } from '../types'
import { isWorked, shiftMinutes, toMinutes } from './schedule'

/** Fixed demo step when moving an uncovered shift later. */
export const DELAY_SHIFT_STEP_MINUTES = 60

/** Soft end-of-day cap so repeated delays stay within a trainee-demo day. */
export const DELAY_SHIFT_LATEST_END_MINUTES = 22 * 60

const formatTime = (totalMinutes: number): string => {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

/** Adds minutes to HH:mm. Returns null when the result is outside 00:00–24:00. */
export function addMinutesToTime(time: string, deltaMinutes: number): string | null {
  const next = toMinutes(time) + deltaMinutes
  if (next < 0 || next > 24 * 60) return null
  return formatTime(next)
}

/** Proposed start/end after one delay step, or null if it would pass the demo day cap. */
export function proposedDelayedTimes(
  shift: Pick<Shift, 'start' | 'end'>,
  stepMinutes: number = DELAY_SHIFT_STEP_MINUTES,
): { start: string; end: string } | null {
  const start = addMinutesToTime(shift.start, stepMinutes)
  const end = addMinutesToTime(shift.end, stepMinutes)
  if (!start || !end) return null
  if (toMinutes(end) > DELAY_SHIFT_LATEST_END_MINUTES) return null
  return { start, end }
}

/**
 * True when at least one cleaner still has daily capacity for this shift's duration.
 * Overlap/key conflicts are ignored — delay is only a soft fallback when no one fits now.
 */
export function someCleanerHasHoursLeft(
  cleaners: Cleaner[],
  shifts: Shift[],
  shift: Pick<Shift, 'date' | 'start' | 'end'>,
): boolean {
  const duration = shiftMinutes(shift as Shift)
  if (duration <= 0) return false

  return cleaners.some((cleaner) => {
    const worked = shifts
      .filter((s) => s.cleanerId === cleaner.id && s.date === shift.date && isWorked(s))
      .reduce((sum, s) => sum + shiftMinutes(s), 0)
    return worked + duration <= cleaner.maxHoursPerDay * 60
  })
}

/**
 * Offer "move later" only when the uncovered shift has no eligible substitute,
 * a later slot still fits the demo day, and someone still has hours left.
 */
export function canOfferDelayShift(
  shift: Shift,
  hasSuitable: boolean,
  cleaners: Cleaner[],
  shifts: Shift[],
  stepMinutes: number = DELAY_SHIFT_STEP_MINUTES,
): boolean {
  if (shift.status !== 'uncovered' || hasSuitable) return false
  if (!proposedDelayedTimes(shift, stepMinutes)) return false
  return someCleanerHasHoursLeft(cleaners, shifts, shift)
}
