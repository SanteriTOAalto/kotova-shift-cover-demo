/**
 * Hand-checked expectations for the seed day.
 *
 * A substitute is valid when they have no overlapping shift and stay within maxHoursPerDay.
 * Missing a site key is only a soft warning (not a usual site). Area is a ranking tie-breaker.
 */
export interface AbsenceScenario {
  absentCleanerId: string
  /** Planned shifts of the absent cleaner mapped to the valid substitute ids. */
  validSubstitutes: Record<string, string[]>
  note: string
}

export const absenceScenarios: AbsenceScenario[] = [
  {
    absentCleanerId: 'siivoaja1',
    validSubstitutes: {
      // Free morning; siivoaja7 local. siivoaja8 lacks Kamppi key → soft warning only.
      'shift-02': ['siivoaja3', 'siivoaja6', 'siivoaja7', 'siivoaja8'],
      // Free mid-morning; siivoaja8 lacks Tripla key → soft warning only.
      'shift-03': ['siivoaja6', 'siivoaja7', 'siivoaja8'],
      // siivoaja2 local at limit; siivoaja4 has slack in Espoo. (siivoaja7 overlaps Isomyyri.)
      'shift-04': ['siivoaja2', 'siivoaja4'],
    },
    note: 'Several uncovered shifts have multiple valid substitutes. Giving one person both Kamppi and Tripla can hit hour limits.',
  },
  {
    absentCleanerId: 'siivoaja5',
    validSubstitutes: {
      // No key needed; several people are free in the morning.
      'shift-12': ['siivoaja3', 'siivoaja4', 'siivoaja6', 'siivoaja7', 'siivoaja8'],
      // Free mid-morning; siivoaja6/7 lack Myyrmanni key → soft warning only.
      'shift-13': ['siivoaja3', 'siivoaja6', 'siivoaja7', 'siivoaja8'],
      // Everyone free enough still overlaps Flamingo (e.g. Jumbo / afternoon shifts).
      'shift-14': [],
    },
    note: 'shift-14 (Flamingo) still has no valid substitute (overlap).',
  },
]
