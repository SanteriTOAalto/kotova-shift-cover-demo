/**
 * Hand-checked expectations for the seed day.
 *
 * A substitute is valid when they have the key (if the site requires one), have no overlapping
 * shift, and stay within maxHoursPerDay. Area is only a ranking tie-breaker.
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
      // Several with Kamppi key / free morning (siivoaja7 is also local).
      'shift-02': ['siivoaja3', 'siivoaja6', 'siivoaja7'],
      // Tripla key holders who are free: siivoaja6 and siivoaja7.
      'shift-03': ['siivoaja6', 'siivoaja7'],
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
      // Myyrmanni key: siivoaja3 and siivoaja8.
      'shift-13': ['siivoaja3', 'siivoaja8'],
      // Only siivoaja6 has Flamingo among available, but Jumbo overlaps.
      'shift-14': [],
    },
    note: 'shift-14 (Flamingo) still has no valid substitute (key + overlap).',
  },
]
