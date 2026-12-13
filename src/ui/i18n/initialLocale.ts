import { LOCALES, type Locale } from '../../content/locale'

/** The saved choice wins; on a first visit a Spanish browser gets Spanish, everyone else English. */
export function initialLocale(saved: string | null, languages: readonly string[]): Locale {
  if (saved && (LOCALES as readonly string[]).includes(saved)) return saved as Locale
  return languages[0]?.toLowerCase().startsWith('es') ? 'es' : 'en'
}
