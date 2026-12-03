import { cleanerName } from '../data/cleaners'
import { useLanguage } from '../i18n/LanguageContext'
import { formatMinutes } from '../logic/schedule'
import type { CleanerCardModel } from '../view/buildDayViewModel'
import { AssignSubstituteControl } from './AssignSubstituteControl'

interface CleanerCardProps {
  card: CleanerCardModel
  onMarkDone: (shiftId: string) => void
  onMarkAbsent: (cleanerId: string) => void
  onAssignSubstitute: (shiftId: string, cleanerId: string) => void
  onDelayShift: (shiftId: string) => void
}

export function CleanerCard({
  card,
  onMarkDone,
  onMarkAbsent,
  onAssignSubstitute,
  onDelayShift,
}: CleanerCardProps) {
  const { t } = useLanguage()
  const { cleaner, absent, workedMinutes, shifts } = card

  return (
    <section className={`cleaner ${absent ? 'cleaner-absent' : ''}`}>
      <header>
        <div>
          <h3>{cleaner.name}</h3>
          <p className="muted">{cleaner.area}</p>
        </div>
        {absent ? (
          <span className="badge badge-absent">{t.absent}</span>
        ) : (
          <button onClick={() => onMarkAbsent(cleaner.id)}>{t.markAbsent}</button>
        )}
      </header>

      <p className="hours">{t.hours(formatMinutes(workedMinutes), cleaner.maxHoursPerDay)}</p>

      <ul className="shifts">
        {shifts.map(({ shift, site, originalCleanerId, validSuggestions, canDelay }) => (
          <li key={shift.id} className={`shift shift-${shift.status}`}>
            <span className="time">
              {shift.start}–{shift.end}
            </span>
            <span className="site">
              {site.name}
              <span className="muted"> · {site.area}</span>
              {originalCleanerId && (
                <span className="substitute-note">
                  {t.substituteNote(cleanerName(originalCleanerId))}
                </span>
              )}
            </span>
            <span className={`badge badge-${shift.status}`}>{t.statusLabels[shift.status]}</span>
            {shift.status === 'planned' ? (
              <button onClick={() => onMarkDone(shift.id)}>{t.markDone}</button>
            ) : shift.status === 'uncovered' ? (
              <AssignSubstituteControl
                shiftId={shift.id}
                siteName={site.name}
                validSuggestions={validSuggestions}
                canDelay={canDelay}
                onAssign={onAssignSubstitute}
                onDelay={onDelayShift}
              />
            ) : (
              <span />
            )}
          </li>
        ))}
        {shifts.length === 0 && <li className="muted">{t.noShifts}</li>}
      </ul>
    </section>
  )
}
