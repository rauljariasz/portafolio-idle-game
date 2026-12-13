import { useEffect, useRef } from 'react'
import { PROFILE } from '../../content/cv'

interface IntroPanelProps {
  touch: boolean
  onStart: () => void
  onOpenCv: () => void
}

/** First-visit welcome: who Raúl is, how to play, and a shortcut straight to the CV. */
export function IntroPanel({ touch, onStart, onOpenCv }: IntroPanelProps) {
  const startRef = useRef<HTMLButtonElement>(null)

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
        <h2 id="intro-title">Hi, I'm {PROFILE.name}</h2>
        <p className="cv__title">
          {PROFILE.title} · {PROFILE.location}
        </p>
        <p className="cv__summary">
          This portfolio is a small idle game. Play as me: work, study, eat, sleep and go out with my family while
          keeping the needs bars up.
        </p>
        <ul className="intro__steps">
          <li>{touch ? 'Move with the joystick, tap the prompt to interact.' : 'Move with WASD or the arrows, press E to interact.'}</li>
          <li>Studying earns new skills, working earns coins and career XP. Progress keeps going while you are away.</li>
          <li>Growing my career and skills unlocks my real projects. The Quick CV is always one click away.</li>
        </ul>
        <div className="intro__actions">
          <button ref={startRef} type="button" className="btn btn--primary" onClick={onStart}>
            Start playing
          </button>
          <button type="button" className="btn" onClick={onOpenCv}>
            Just show me the CV
          </button>
        </div>
      </article>
    </div>
  )
}
