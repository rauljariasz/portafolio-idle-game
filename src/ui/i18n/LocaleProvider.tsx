import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Locale } from '../../content/locale'
import { initialLocale } from './initialLocale'
import { MESSAGES, type Messages } from './messages'

const STORAGE_KEY = 'raul-idle-dev:locale'

interface I18n {
  locale: Locale
  t: Messages
  setLocale: (locale: Locale) => void
  toggleLocale: () => void
}

const I18nContext = createContext<I18n | null>(null)

function readSaved(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

/** Holds the UI language, remembers the visitor's choice and keeps `<html lang>` in sync. */
export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => initialLocale(readSaved(), navigator.languages ?? [navigator.language]))

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Private mode or full storage: the choice still applies for this visit.
    }
  }, [])

  const value = useMemo<I18n>(
    () => ({ locale, t: MESSAGES[locale], setLocale, toggleLocale: () => setLocale(locale === 'en' ? 'es' : 'en') }),
    [locale, setLocale],
  )
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18n {
  const value = useContext(I18nContext)
  if (!value) throw new Error('useI18n must be used inside LocaleProvider')
  return value
}
