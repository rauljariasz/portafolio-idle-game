import { useI18n } from '../i18n/LocaleProvider'

/** Compact EN / ES toggle for panels (the HUD has its own button). */
export function LanguageSwitch() {
  const { locale, t, toggleLocale } = useI18n()
  return (
    <button type="button" className="btn language-switch" onClick={toggleLocale} aria-label={t.switchLanguage} title={t.switchLanguage}>
      <span className={locale === 'en' ? 'is-active' : undefined}>EN</span>
      <span className={locale === 'es' ? 'is-active' : undefined}>ES</span>
    </button>
  )
}
