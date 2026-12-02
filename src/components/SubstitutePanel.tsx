import { cleanerName } from '../data/cleaners'
import {
  formatConflict,
  formatFitReason,
  formatSoftWarning,
  formatSubstituteSummary,
} from '../i18n/formatLogic'
import { useLanguage } from '../i18n/LanguageContext'
import { DELAY_SHIFT_STEP_MINUTES } from '../logic/delayShift'
import { formatMinutes } from '../logic/schedule'
import type { SubstituteResult } from '../logic/suggestSubstitutes'
import type { Shift, Site } from '../types'

interface SubstitutePanelProps {
  shift: Shift
  site: Site
  result: SubstituteResult
  canDelay: boolean
  onConfirm: (cleanerId: string) => void
  onDelay: () => void
}

export function SubstitutePanel({
  shift,
  site,
  result,
  canDelay,
  onConfirm,
  onDelay,
}: SubstitutePanelProps) {
  const { t } = useLanguage()
  const valid = result.suggestions.filter((s) => s.valid)
  const invalid = result.suggestions.filter((s) => !s.valid)
  const summary = formatSubstituteSummary(result, site.name, t)

  return (
    <article className={`uncovered ${result.hasSuitable ? '' : 'uncovered-none'}`}>
      <header>
        <h3>
          {site.name} <span className="muted">({site.area})</span>
        </h3>
        <p className="time">
          {shift.start}–{shift.end} · {t.originally(cleanerName(shift.cleanerId))}
        </p>
      </header>

      {result.hasSuitable ? (
        <ol className="suggestions">
          {valid.map((suggestion, index) => (
            <li key={suggestion.cleanerId} className={index === 0 ? 'best' : ''}>
              <div className="suggestion-head">
                <strong>{cleanerName(suggestion.cleanerId)}</strong>
                {index === 0 && <span className="badge badge-best">{t.bestChoice}</span>}
                <span className="muted">{t.remaining(formatMinutes(suggestion.remainingMinutes))}</span>
                <button className="primary" onClick={() => onConfirm(suggestion.cleanerId)}>
                  {t.confirmSubstitute}
                </button>
              </div>
              <ul className="reasons">
                {suggestion.reasons.map((reason) => {
                  const text = formatFitReason(reason, site.name, t)
                  return <li key={text}>{text}</li>
                })}
              </ul>
              {suggestion.warnings.length > 0 && (
                <ul className="soft-warnings">
                  {suggestion.warnings.map((warning) => {
                    const text = formatSoftWarning(warning, t)
                    return <li key={text}>{text}</li>
                  })}
                </ul>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <div className="none-found-block">
          <p className="none-found" role="alert">
            {summary}
          </p>
          {canDelay && (
            <div className="delay-fallback">
              <p className="muted">{t.delayShiftHint}</p>
              <button type="button" onClick={onDelay}>
                {t.delayShiftLater(DELAY_SHIFT_STEP_MINUTES)}
              </button>
            </div>
          )}
        </div>
      )}

      <details open={!result.hasSuitable}>
        <summary>
          {result.hasSuitable ? t.notSuitable(invalid.length) : t.whyNotSuitable(invalid.length)}
        </summary>
        <ul className="rejected">
          {invalid.map((suggestion) => (
            <li key={suggestion.cleanerId}>
              <strong>{cleanerName(suggestion.cleanerId)}</strong>
              <ul>
                {suggestion.conflicts.map((conflict) => {
                  const text = formatConflict(
                    conflict,
                    cleanerName(conflict.cleanerId),
                    conflict.type === 'missing_key' ? site.name : '',
                    t,
                  )
                  return <li key={text}>{text}</li>
                })}
              </ul>
            </li>
          ))}
        </ul>
      </details>
    </article>
  )
}
