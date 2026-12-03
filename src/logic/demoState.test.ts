import { describe, expect, it } from 'vitest'
import { cleaners } from '../data/cleaners'
import { sites } from '../data/sites'
import {
  assignSubstitute,
  createInitialState,
  delayUncoveredShift,
  markCleanerAbsent,
  markShiftDone,
} from './demoState'
import { findConflicts } from './findConflicts'
import { suggestSubstitutes } from './suggestSubstitutes'

const statusOf = (state: ReturnType<typeof createInitialState>, shiftId: string) =>
  state.shifts.find((s) => s.id === shiftId)!

describe('demoState', () => {
  it('starts from the seed data without sharing objects with it', () => {
    const a = createInitialState()
    a.shifts[0].status = 'uncovered'
    expect(createInitialState().shifts[0].status).toBe('planned')
  })

  it('marks a planned shift done', () => {
    const state = markShiftDone(createInitialState(), 'shift-02')
    expect(statusOf(state, 'shift-02').status).toBe('done')
  })

  it('does not mark an uncovered shift done', () => {
    const absent = markCleanerAbsent(createInitialState(), 'siivoaja1')
    const state = markShiftDone(absent, 'shift-02')
    expect(statusOf(state, 'shift-02').status).toBe('uncovered')
  })

  it('makes only the planned shifts of an absent cleaner uncovered', () => {
    const state = markCleanerAbsent(createInitialState(), 'siivoaja1')
    expect(state.absentCleanerIds).toEqual(['siivoaja1'])
    expect(['shift-02', 'shift-03', 'shift-04'].map((id) => statusOf(state, id).status)).toEqual([
      'uncovered',
      'uncovered',
      'uncovered',
    ])
    expect(statusOf(state, 'shift-05').status).toBe('planned')
  })

  it('assigns a substitute and remembers the original cleaner', () => {
    const absent = markCleanerAbsent(createInitialState(), 'siivoaja1')
    const state = assignSubstitute(absent, 'shift-02', 'siivoaja6')
    expect(statusOf(state, 'shift-02')).toMatchObject({ cleanerId: 'siivoaja6', status: 'planned' })
    expect(state.originalCleaners['shift-02']).toBe('siivoaja1')
    expect(findConflicts(state.shifts, cleaners, sites)).toEqual([])
  })

  it('updates later suggestions after a substitute is confirmed', () => {
    const absent = markCleanerAbsent(createInitialState(), 'siivoaja1')
    const state = assignSubstitute(absent, 'shift-02', 'siivoaja6')
    const available = cleaners.filter((c) => !state.absentCleanerIds.includes(c.id))
    // siivoaja6: Jumbo 2 h + Kamppi 2 h = 4 h; Tripla 2.5 h would break the 6 h limit
    const result = suggestSubstitutes(statusOf(state, 'shift-03'), state.shifts, available, sites)
    expect(result.suggestions.find((s) => s.cleanerId === 'siivoaja6')?.valid).toBe(false)
    // siivoaja7 still has the Tripla key and is free
    expect(result.hasSuitable).toBe(true)
    expect(result.suggestions.filter((s) => s.valid).map((s) => s.cleanerId)).toContain('siivoaja7')
  })

  it('leaves state unchanged for an unknown or already covered shift', () => {
    const state = createInitialState()
    expect(assignSubstitute(state, 'shift-02', 'siivoaja6')).toBe(state)
    expect(markShiftDone(state, 'nope')).toBe(state)
  })

  it('delays only uncovered shifts', () => {
    const absent = markCleanerAbsent(createInitialState(), 'siivoaja5')
    const delayed = delayUncoveredShift(absent, 'shift-14')
    expect(statusOf(delayed, 'shift-14')).toMatchObject({ start: '12:30', end: '16:00' })
    expect(delayUncoveredShift(createInitialState(), 'shift-14')).toEqual(createInitialState())
  })
})
