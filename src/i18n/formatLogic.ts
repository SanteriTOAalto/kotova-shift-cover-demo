import type { Conflict } from '../logic/findConflicts'
import { formatMinutes } from '../logic/schedule'
import type { FitReason, SoftWarning, SubstituteResult } from '../logic/suggestSubstitutes'
import type { Messages } from './messages'

export function formatConflict(
  conflict: Conflict,
  cleanerName: string,
  siteName: string,
  t: Messages,
): string {
  switch (conflict.type) {
    case 'missing_key':
      return t.missingKey(cleanerName, siteName)
    case 'overlap':
      return t.overlap(
        cleanerName,
        conflict.ranges[0].start,
        conflict.ranges[0].end,
        conflict.ranges[1].start,
        conflict.ranges[1].end,
      )
    case 'overtime':
      return t.overtime(
        cleanerName,
        formatMinutes(conflict.workedMinutes),
        conflict.maxHoursPerDay,
      )
  }
}

export function formatFitReason(
  reason: FitReason,
  siteName: string,
  t: Messages,
): string {
  switch (reason.code) {
    case 'free_at':
      return t.freeAt(reason.start, reason.end)
    case 'has_key':
      return t.hasKey(siteName)
    case 'no_key_needed':
      return t.noKeyNeeded
    case 'same_area':
      return t.sameArea(reason.area)
    case 'different_area':
      return t.differentArea(reason.cleanerArea, reason.siteArea)
    case 'hours_left':
      return t.hoursLeft(formatMinutes(reason.remainingMinutes))
  }
}

export function formatSoftWarning(warning: SoftWarning, t: Messages): string {
  switch (warning.code) {
    case 'tight_travel':
      return t.tightTravel(warning.gapMinutes, warning.fromArea, warning.toArea)
  }
}

export function formatSubstituteSummary(
  result: SubstituteResult,
  siteName: string,
  t: Messages,
): string {
  if (result.hasSuitable) {
    return t.suitableCount(result.suggestions.filter((s) => s.valid).length)
  }
  return t.noSuitable(siteName, result.start, result.end)
}
