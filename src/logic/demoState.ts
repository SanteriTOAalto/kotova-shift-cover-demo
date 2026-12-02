import { shifts as seedShifts } from '../data/shifts'
import type { Shift } from '../types'
import { DELAY_SHIFT_STEP_MINUTES, proposedDelayedTimes } from './delayShift'

export interface DemoState {
  shifts: Shift[]
  absentCleanerIds: string[]
  /** shiftId -> the cleaner who was originally scheduled, for shifts given to a substitute. */
  originalCleaners: Record<string, string>
}

export const createInitialState = (): DemoState => ({
  shifts: seedShifts.map((shift) => ({ ...shift })),
  absentCleanerIds: [],
  originalCleaners: {},
})

const updateShift = (state: DemoState, shiftId: string, change: Partial<Shift>): DemoState => ({
  ...state,
  shifts: state.shifts.map((shift) => (shift.id === shiftId ? { ...shift, ...change } : shift)),
})

/** Only planned shifts can be completed. */
export function markShiftDone(state: DemoState, shiftId: string): DemoState {
  const shift = state.shifts.find((s) => s.id === shiftId)
  if (!shift || shift.status !== 'planned') return state
  return updateShift(state, shiftId, { status: 'done' })
}

/** The cleaner's planned shifts become uncovered; finished shifts stay done. */
export function markCleanerAbsent(state: DemoState, cleanerId: string): DemoState {
  if (state.absentCleanerIds.includes(cleanerId)) return state
  return {
    ...state,
    absentCleanerIds: [...state.absentCleanerIds, cleanerId],
    shifts: state.shifts.map((shift) =>
      shift.cleanerId === cleanerId && shift.status === 'planned'
        ? { ...shift, status: 'uncovered' }
        : shift,
    ),
  }
}

/** Gives an uncovered shift to a substitute and remembers who was originally scheduled. */
export function assignSubstitute(state: DemoState, shiftId: string, substituteId: string): DemoState {
  const shift = state.shifts.find((s) => s.id === shiftId)
  if (!shift || shift.status !== 'uncovered') return state
  const next = updateShift(state, shiftId, { cleanerId: substituteId, status: 'planned' })
  return {
    ...next,
    originalCleaners: { ...next.originalCleaners, [shiftId]: shift.cleanerId },
  }
}

/**
 * Moves an uncovered shift later by a fixed demo step so ranking can be retried.
 * No-op when the shift is missing, already covered, or the new end would pass the day cap.
 */
export function delayUncoveredShift(
  state: DemoState,
  shiftId: string,
  stepMinutes: number = DELAY_SHIFT_STEP_MINUTES,
): DemoState {
  const shift = state.shifts.find((s) => s.id === shiftId)
  if (!shift || shift.status !== 'uncovered') return state
  const nextTimes = proposedDelayedTimes(shift, stepMinutes)
  if (!nextTimes) return state
  return updateShift(state, shiftId, nextTimes)
}
