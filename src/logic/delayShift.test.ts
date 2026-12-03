import { describe, expect, it } from 'vitest'
import { cleaners } from '../data/cleaners'
import { sites } from '../data/sites'
import type { Cleaner } from '../types'
import {
  addMinutesToTime,
  canOfferDelayShift,
  DELAY_SHIFT_STEP_MINUTES,
  proposedDelayedTimes,
  someCleanerHasHoursLeft,
} from './delayShift'
import { createInitialState, delayUncoveredShift, markCleanerAbsent } from './demoState'
import { suggestSubstitutes } from './suggestSubstitutes'

describe('delayShift helpers', () => {
  it('adds a fixed step to HH:mm and rejects times past 24:00', () => {
    expect(addMinutesToTime('11:30', 60)).toBe('12:30')
    expect(addMinutesToTime('23:30', 60)).toBe(null)
    expect(proposedDelayedTimes({ start: '11:30', end: '15:00' })).toEqual({
      start: '12:30',
      end: '16:00',
    })
    expect(proposedDelayedTimes({ start: '19:00', end: '21:30' })).toBe(null)
  })

  it('detects remaining daily capacity for the shift duration', () => {
    const state = markCleanerAbsent(createInitialState(), 'siivoaja5')
    const available = cleaners.filter((c) => !state.absentCleanerIds.includes(c.id))
    const shift = state.shifts.find((s) => s.id === 'shift-14')!
    expect(someCleanerHasHoursLeft(available, state.shifts, shift)).toBe(true)

    const fullDay: Cleaner[] = available.map((c) => ({ ...c, maxHoursPerDay: 0 }))
    expect(someCleanerHasHoursLeft(fullDay, state.shifts, shift)).toBe(false)
  })

  it('offers delay only when uncovered, unsuitable, and hours remain', () => {
    const state = markCleanerAbsent(createInitialState(), 'siivoaja5')
    const available = cleaners.filter((c) => !state.absentCleanerIds.includes(c.id))
    const shift = state.shifts.find((s) => s.id === 'shift-14')!
    const result = suggestSubstitutes(shift, state.shifts, available, sites)

    expect(result.hasSuitable).toBe(false)
    expect(canOfferDelayShift(shift, result.hasSuitable, available, state.shifts)).toBe(true)
    expect(canOfferDelayShift({ ...shift, status: 'planned' }, false, available, state.shifts)).toBe(
      false,
    )
    expect(canOfferDelayShift(shift, true, available, state.shifts)).toBe(false)
  })
})

describe('delayUncoveredShift + ranking refresh', () => {
  it('bumps an uncovered shift by the demo step', () => {
    const absent = markCleanerAbsent(createInitialState(), 'siivoaja5')
    const delayed = delayUncoveredShift(absent, 'shift-14')
    expect(delayed.shifts.find((s) => s.id === 'shift-14')).toMatchObject({
      start: '12:30',
      end: '16:00',
      status: 'uncovered',
    })
  })

  it('leaves planned shifts and over-cap delays unchanged', () => {
    const state = createInitialState()
    expect(delayUncoveredShift(state, 'shift-14')).toBe(state)

    const absent = markCleanerAbsent(state, 'siivoaja5')
    const late = {
      ...absent,
      shifts: absent.shifts.map((s) =>
        s.id === 'shift-14' ? { ...s, start: '19:00', end: '21:30' } : s,
      ),
    }
    expect(delayUncoveredShift(late, 'shift-14')).toBe(late)
  })

  it('makes Flamingo coverable after enough delays past Jumbo', () => {
    let state = markCleanerAbsent(createInitialState(), 'siivoaja5')
    const available = () => cleaners.filter((c) => !state.absentCleanerIds.includes(c.id))

    const before = suggestSubstitutes(
      state.shifts.find((s) => s.id === 'shift-14')!,
      state.shifts,
      available(),
      sites,
    )
    expect(before.hasSuitable).toBe(false)
    expect(before.suggestions.find((s) => s.cleanerId === 'siivoaja6')?.valid).toBe(false)

    // 11:30 → 15:30 (4 × 60 min) clears Jumbo 13:30–15:30 for siivoaja6
    for (let i = 0; i < 4; i++) {
      state = delayUncoveredShift(state, 'shift-14')
    }

    const shift = state.shifts.find((s) => s.id === 'shift-14')!
    expect(shift).toMatchObject({ start: '15:30', end: '19:00' })

    const after = suggestSubstitutes(shift, state.shifts, available(), sites)
    expect(after.hasSuitable).toBe(true)
    expect(after.suggestions.find((s) => s.cleanerId === 'siivoaja6')?.valid).toBe(true)
    expect(DELAY_SHIFT_STEP_MINUTES).toBe(60)
  })
})
