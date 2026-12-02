import type { Shift } from '../types'

export const toMinutes = (time: string): number => {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export const formatMinutes = (totalMinutes: number): string => {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`
}

/** Back-to-back shifts (one ends when the next starts) do not overlap. */
export const shiftsOverlap = (a: Shift, b: Shift): boolean =>
  a.date === b.date &&
  toMinutes(a.start) < toMinutes(b.end) &&
  toMinutes(b.start) < toMinutes(a.end)

/** Uncovered shifts are not worked by anyone, so they do not load the cleaner. */
export const isWorked = (shift: Shift): boolean => shift.status !== 'uncovered'

export const shiftMinutes = (shift: Shift): number =>
  toMinutes(shift.end) - toMinutes(shift.start)
