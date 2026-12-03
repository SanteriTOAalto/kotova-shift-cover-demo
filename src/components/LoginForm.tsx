import { useState, type FormEvent } from 'react'
import { DEMO_EMAIL, DEMO_PASSWORD, isValidLogin } from '../auth'
import { useLanguage } from '../i18n/LanguageContext'
import { LanguageToggle } from './LanguageToggle'

interface LoginFormProps {
  onLogin: () => void
}

export function LoginForm({ onLogin }: LoginFormProps) {
  const { t } = useLanguage()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [failed, setFailed] = useState(false)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (isValidLogin(email, password)) onLogin()
    else setFailed(true)
  }

  return (
    <main className="login">
      <form className="login-card" onSubmit={handleSubmit}>
        <div className="login-top">
          <p className="eyebrow">{t.brand}</p>
          <LanguageToggle />
        </div>
        <h1>{t.appTitle}</h1>
        <p className="muted">{t.loginIntro}</p>
        <div className="app-blurb">
          <p>{t.appPurpose}</p>
          <p className="app-blurb-stack">{t.appStack}</p>
        </div>

        <label>
          {t.email}
          <input
            type="email"
            value={email}
            autoComplete="username"
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label>
          {t.password}
          <input
            type="password"
            value={password}
            autoComplete="current-password"
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>

        {failed && <p className="error">{t.loginFailed}</p>}

        <button type="submit" className="primary">
          {t.loginButton}
        </button>
        <p className="hint">{t.demoCredentials(DEMO_EMAIL, DEMO_PASSWORD)}</p>
      </form>
    </main>
  )
}
