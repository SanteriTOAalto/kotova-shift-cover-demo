import { cleanerName } from '../data/cleaners'
import { siteName } from '../data/sites'
import { formatConflict } from '../i18n/formatLogic'
import { useLanguage } from '../i18n/LanguageContext'
import type { DayViewModel } from '../view/buildDayViewModel'
import { CleanerCard } from './CleanerCard'
import { SubstitutePanel } from './SubstitutePanel'

interface DayViewProps {
  model: DayViewModel
  onMarkDone: (shiftId: string) => void
  onMarkAbsent: (cleanerId: string) => void
  onConfirmSubstitute: (shiftId: string, cleanerId: string) => void
  onDelayShift: (shiftId: string) => void
}

export function DayView({
  model,
  onMarkDone,
  onMarkAbsent,
  onConfirmSubstitute,
  onDelayShift,
}: DayViewProps) {
  const { t } = useLanguage()

  return (
    <>
      {model.conflicts.length > 0 && (
        <section className="warnings" role="alert">
          <h2>{t.warnings}</h2>
          <ul>
            {model.conflicts.map((conflict) => (
              <li key={`${conflict.type}-${conflict.shiftIds.join('-')}`}>
                {formatConflict(
                  conflict,
                  cleanerName(conflict.cleanerId),
                  conflict.type === 'missing_key' ? siteName(conflict.siteId) : '',
                  t,
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {model.uncoveredPanels.length > 0 && (
        <section className="uncovered-section">
          <h2>{t.uncoveredHeading(model.uncoveredPanels.length)}</h2>
          <p className="muted">{t.uncoveredHint}</p>
          {model.uncoveredPanels.map((panel) => (
            <SubstitutePanel
              key={panel.shift.id}
              shift={panel.shift}
              site={panel.site}
              result={panel.result}
              canDelay={panel.canDelay}
              onConfirm={(cleanerId) => onConfirmSubstitute(panel.shift.id, cleanerId)}
              onDelay={() => onDelayShift(panel.shift.id)}
            />
          ))}
        </section>
      )}

      <section>
        <h2>{t.cleanersHeading}</h2>
        <div className="cleaner-grid">
          {model.cleanerCards.map((card) => (
            <CleanerCard
              key={card.cleaner.id}
              card={card}
              onMarkDone={onMarkDone}
              onMarkAbsent={onMarkAbsent}
              onAssignSubstitute={onConfirmSubstitute}
              onDelayShift={onDelayShift}
            />
          ))}
        </div>
      </section>
    </>
  )
}
