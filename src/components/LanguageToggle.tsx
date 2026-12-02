import { useLanguage } from '../i18n/LanguageContext'

export function LanguageToggle() {
  const { locale, toggleLocale, t } = useLanguage()
  return (
    <button
      type="button"
      className="lang-toggle"
      onClick={toggleLocale}
      aria-label={locale === 'fi' ? 'Switch to English' : 'Vaihda suomeksi'}
    >
      {t.languageToggle}
    </button>
  )
}
