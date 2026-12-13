import { useEffect, useRef } from 'react'
import { cvFor } from '../../content/cv'
import { useI18n } from '../i18n/LocaleProvider'
import { LanguageSwitch } from './LanguageSwitch'

interface IntroPanelProps {
  touch: boolean
  onStart: () => void
  onOpenCv: () => void
}

/** First-visit welcome: who Raúl is, how to play, and a shortcut straight to the CV. */
export function IntroPanel({ touch, onStart, onOpenCv }: IntroPanelProps) {
  const startRef = useRef<HTMLButtonElement>(null)
  const { locale, t } = useI18n()
  const { profile } = cvFor(locale)

  useEffect(() => {
    startRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onStart()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onStart])

  return (
    <div className="overlay">
      <article className="panel cv intro" role="dialog" aria-modal="true" aria-labelledby="intro-title">
        <div className="cv__header">
          <h2 id="intro-title">{t.intro.hello(profile.name)}</h2>
          <LanguageSwitch />
        </div>
        <p className="cv__title">
          {profile.title} · {profile.location}
        </p>
        <p className="cv__summary">
          {t.intro.summary}
        </p>
        <ul className="intro__steps">
          <li>{touch ? t.intro.moveTouch : t.intro.moveKeyboard}</li>
          <li>{t.intro.progress}</li>
          <li>{t.intro.unlocks}</li>
        </ul>
        <div className="intro__actions">
          <button ref={startRef} type="button" className="btn btn--primary" onClick={onStart}>
            {t.intro.start}
          </button>
          <button type="button" className="btn" onClick={onOpenCv}>
            {t.intro.justCv}
          </button>
        </div>
      </article>
    </div>
  )
}
