import type { Cleaner, Shift, Site } from '../types'
import type { DemoState } from '../logic/demoState'
import { findConflicts, type Conflict } from '../logic/findConflicts'
import { isWorked, shiftMinutes, toMinutes } from '../logic/schedule'
import { suggestSubstitutes, type SubstituteResult, type Suggestion } from '../logic/suggestSubstitutes'

export interface CleanerShiftRow {
  shift: Shift
  site: Site
  originalCleanerId?: string
  /** Ranked valid substitutes for uncovered shifts; empty otherwise. */
  validSuggestions: Suggestion[]
}

export interface CleanerCardModel {
  cleaner: Cleaner
  absent: boolean
  workedMinutes: number
  shifts: CleanerShiftRow[]
}

export interface UncoveredPanelModel {
  shift: Shift
  site: Site
  result: SubstituteResult
}

export interface DayViewModel {
  conflicts: Conflict[]
  uncoveredPanels: UncoveredPanelModel[]
  cleanerCards: CleanerCardModel[]
  /** shiftId -> ranked valid suggestions (shared by panels and cards). */
  validByShiftId: Record<string, Suggestion[]>
}

/** Pure selector: prepares day-view data without locale or React. */
export function buildDayViewModel(
  state: DemoState,
  allCleaners: Cleaner[],
  allSites: Site[],
): DayViewModel {
  const availableCleaners = allCleaners.filter((c) => !state.absentCleanerIds.includes(c.id))
  const conflicts = findConflicts(state.shifts, allCleaners, allSites)

  const uncovered = state.shifts
    .filter((s) => s.status === 'uncovered')
    .sort((a, b) => toMinutes(a.start) - toMinutes(b.start))

  const uncoveredPanels: UncoveredPanelModel[] = uncovered.map((shift) => {
    const site = allSites.find((s) => s.id === shift.siteId)!
    const result = suggestSubstitutes(shift, state.shifts, availableCleaners, allSites)
    return { shift, site, result }
  })

  const validByShiftId: Record<string, Suggestion[]> = {}
  for (const panel of uncoveredPanels) {
    validByShiftId[panel.shift.id] = panel.result.suggestions.filter((s) => s.valid)
  }

  const cleanerCards: CleanerCardModel[] = allCleaners.map((cleaner) => {
    const ownShifts = state.shifts
      .filter((s) => s.cleanerId === cleaner.id)
      .sort((a, b) => toMinutes(a.start) - toMinutes(b.start))

    return {
      cleaner,
      absent: state.absentCleanerIds.includes(cleaner.id),
      workedMinutes: ownShifts.filter(isWorked).reduce((sum, s) => sum + shiftMinutes(s), 0),
      shifts: ownShifts.map((shift) => ({
        shift,
        site: allSites.find((s) => s.id === shift.siteId)!,
        originalCleanerId: state.originalCleaners[shift.id],
        validSuggestions: shift.status === 'uncovered' ? (validByShiftId[shift.id] ?? []) : [],
      })),
    }
  })

  return { conflicts, uncoveredPanels, cleanerCards, validByShiftId }
}
