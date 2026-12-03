import { useEffect, useMemo, useState } from 'react'
import { DEMO_EMAIL } from './auth'
import { DayView } from './components/DayView'
import { LanguageToggle } from './components/LanguageToggle'
import { LoginForm } from './components/LoginForm'
import { cleaners } from './data/cleaners'
import { SEED_DATE } from './data/shifts'
import { sites } from './data/sites'
import { formatDate } from './i18n/messages'
import { useLanguage } from './i18n/LanguageContext'
import {
  assignSubstitute,
  delayUncoveredShift,
  markCleanerAbsent,
  markShiftDone,
  type DemoState,
} from './logic/demoState'
import { loadLoggedIn, loadState, resetState, saveLoggedIn, saveState } from './storage'
import { buildDayViewModel } from './view/buildDayViewModel'

export function App() {
  const { locale, t } = useLanguage()
  const [loggedIn, setLoggedIn] = useState(() => loadLoggedIn(localStorage))
  const [state, setState] = useState<DemoState>(() => loadState(localStorage))
  const dayModel = useMemo(() => buildDayViewModel(state, cleaners, sites), [state])

  useEffect(() => {
    saveState(localStorage, state)
  }, [state])

  const logIn = () => {
    saveLoggedIn(localStorage, true)
    setLoggedIn(true)
  }

  const logOut = () => {
    saveLoggedIn(localStorage, false)
    setLoggedIn(false)
  }

  const reset = () => {
    if (window.confirm(t.resetConfirm)) {
      setState(resetState(localStorage))
    }
  }

  if (!loggedIn) return <LoginForm onLogin={logIn} />

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <p className="eyebrow">{t.brand}</p>
          <h1>{t.appTitle}</h1>
          <p className="muted">{t.dayShifts(formatDate(SEED_DATE, locale))}</p>
          <div className="app-blurb">
            <p>{t.appPurpose}</p>
            <p className="app-blurb-stack">{t.appStack}</p>
          </div>
        </div>
        <div className="topbar-actions">
          <span className="muted">{DEMO_EMAIL}</span>
          <LanguageToggle />
          <button onClick={reset}>{t.resetDemo}</button>
          <button onClick={logOut}>{t.logOut}</button>
        </div>
      </header>

      <DayView
        model={dayModel}
        onMarkDone={(shiftId) => setState((current) => markShiftDone(current, shiftId))}
        onMarkAbsent={(cleanerId) => setState((current) => markCleanerAbsent(current, cleanerId))}
        onConfirmSubstitute={(shiftId, cleanerId) =>
          setState((current) => assignSubstitute(current, shiftId, cleanerId))
        }
        onDelayShift={(shiftId) => setState((current) => delayUncoveredShift(current, shiftId))}
      />
    </div>
  )
}
