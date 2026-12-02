import { useState } from 'react'
import { cleanerName } from '../data/cleaners'
import { formatSoftWarning } from '../i18n/formatLogic'
import { useLanguage } from '../i18n/LanguageContext'
import type { Suggestion } from '../logic/suggestSubstitutes'

interface AssignSubstituteControlProps {
  shiftId: string
  validSuggestions: Suggestion[]
  onAssign: (shiftId: string, cleanerId: string) => void
}

export function AssignSubstituteControl({
  shiftId,
  validSuggestions,
  onAssign,
}: AssignSubstituteControlProps) {
  const { t } = useLanguage()
  const defaultId = validSuggestions[0]?.cleanerId ?? ''
  const [selectedId, setSelectedId] = useState(defaultId)

  if (validSuggestions.length === 0) {
    return (
      <button type="button" disabled title={t.noSubstituteAvailable}>
        {t.noSubstituteAvailable}
      </button>
    )
  }

  const selectId = `assign-${shiftId}`
  const chosen =
    selectedId && validSuggestions.some((s) => s.cleanerId === selectedId) ? selectedId : defaultId
  const selected = validSuggestions.find((s) => s.cleanerId === chosen)

  return (
    <div className="assign-control">
      <label className="sr-only" htmlFor={selectId}>
        {t.chooseSubstitute}
      </label>
      <select
        id={selectId}
        value={chosen}
        onChange={(event) => setSelectedId(event.target.value)}
        aria-label={t.chooseSubstitute}
      >
        {validSuggestions.map((suggestion, index) => (
          <option key={suggestion.cleanerId} value={suggestion.cleanerId}>
            {cleanerName(suggestion.cleanerId)}
            {index === 0 ? ` (${t.bestChoice})` : ''}
          </option>
        ))}
      </select>
      <button
        type="button"
        className="primary"
        disabled={!chosen}
        onClick={() => onAssign(shiftId, chosen)}
      >
        {t.confirmAssign}
      </button>
      {selected && selected.warnings.length > 0 && (
        <ul className="soft-warnings">
          {selected.warnings.map((warning) => {
            const text = formatSoftWarning(warning, t)
            return <li key={text}>{text}</li>
          })}
        </ul>
      )}
    </div>
  )
}
