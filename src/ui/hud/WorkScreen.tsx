import { useEffect, useState } from 'react'
import { CAREER_LEVELS, careerLevel } from '../../domain/career'
import type { GameState } from '../../domain/types'
import { useI18n } from '../i18n/LocaleProvider'
import { sessionsFor, type ScriptLine } from './workScript'

const LINE_DELAY_MS = 900
const TYPE_DELAY_MS = 35
const SESSION_PAUSE_MS = 2600
/** Moving still stops working, like everywhere else in the game (the scene is paused under the monitor). */
const STOP_KEYS = new Set(['Escape', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'])
const EXPLORER = ['src/', '  domain/', '  application/', '  infrastructure/', '  ui/', '  world/', 'package.json', 'README.md']

interface WorkScreenProps {
  state: GameState
  reducedMotion: boolean
  touch: boolean
  onStop: () => void
}

/** What Raul sees on his monitor while working: an editor with a Claude Code session running. */
export function WorkScreen({ state, reducedMotion, touch, onStop }: WorkScreenProps) {
  const { locale, t } = useI18n()
  const sessions = sessionsFor(locale)
  const [session, setSession] = useState(0)
  const [shown, setShown] = useState(0)
  const [typed, setTyped] = useState(0)
  const current = sessions[session % sessions.length] ?? sessions[0]
  const lines = current?.lines ?? []
  const prompt = lines[0]?.text ?? ''

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (STOP_KEYS.has(event.key)) onStop()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onStop])

  // Script player: type the prompt, reveal Claude's lines one by one, pause, next session.
  useEffect(() => {
    if (reducedMotion) {
      setTyped(prompt.length)
      setShown(lines.length)
      const next = window.setTimeout(() => advance(), SESSION_PAUSE_MS * 2)
      return () => window.clearTimeout(next)
    }
    if (typed < prompt.length) {
      const id = window.setTimeout(() => setTyped((t) => t + 1), TYPE_DELAY_MS)
      return () => window.clearTimeout(id)
    }
    const id = window.setTimeout(() => (shown < lines.length ? setShown((s) => s + 1) : advance()), shown < lines.length ? LINE_DELAY_MS : SESSION_PAUSE_MS)
    return () => window.clearTimeout(id)

    function advance() {
      setSession((s) => s + 1)
      setShown(1)
      setTyped(0)
    }
  }, [reducedMotion, typed, shown, prompt, lines.length])

  const busy = shown < lines.length
  const level = CAREER_LEVELS[careerLevel(state.xp)]

  return (
    <div className="work-screen" role="dialog" aria-label={t.work.dialog}>
      <div className="ide">
        <div className="ide__titlebar">
          <span className="ide__dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>idle-portfolio · Code</span>
          <button type="button" className="ide__stop" onClick={onStop}>
            {t.work.stop} {!touch && <kbd>Esc</kbd>}
          </button>
        </div>

        <div className="ide__body">
          <nav className="ide__activitybar" aria-hidden="true">
            <i className="is-active" />
            <i />
            <i />
            <i />
          </nav>

          <aside className="ide__explorer" aria-label={t.work.explorer}>
            <p className="ide__heading">{t.work.explorer}</p>
            <ul>
              {EXPLORER.map((entry) => (
                <li key={entry} className={entry.trim().endsWith('/') ? 'is-folder' : undefined}>
                  {entry}
                </li>
              ))}
            </ul>
          </aside>

          <section className="ide__editor" aria-label={t.work.editor(current?.file ?? '')}>
            <div className="ide__tabs">
              <span className="ide__tab is-active">{current?.file.split('/').pop()}</span>
            </div>
            <p className="ide__breadcrumb">{current?.file.replaceAll('/', ' › ')}</p>
            <pre className="ide__code">
              {current?.code.map((line, i) => (
                <div key={i}>
                  <span className="ide__ln">{i + 1}</span>
                  <Highlighted line={line} />
                </div>
              ))}
            </pre>
          </section>

          <section className="ide__claude" aria-label="Claude Code" aria-live="polite">
            <p className="ide__heading">
              <span className="claude-mark" aria-hidden="true">
                ✻
              </span>{' '}
              Claude Code
            </p>
            <div className="claude-log">
              <p className="claude-line claude-line--prompt">
                <span aria-hidden="true">&gt; </span>
                {prompt.slice(0, typed)}
                {typed < prompt.length && <span className="claude-cursor" aria-hidden="true" />}
              </p>
              {lines.slice(1, shown).map((line, i) => (
                <ClaudeLine key={i} line={line} />
              ))}
              {busy && typed >= prompt.length && (
                <p className="claude-line claude-line--thinking">
                  <span className="claude-mark" aria-hidden="true">
                    ✻
                  </span>{' '}
                  {t.work.working}
                </p>
              )}
            </div>
            <p className="claude-input">
              <span aria-hidden="true">&gt; </span>
              <span className="claude-cursor" aria-hidden="true" />
            </p>
          </section>
        </div>

        <footer className="ide__statusbar">
          <span>main</span>
          <span>{t.status.developer(level?.title ?? '')}</span>
          <span>{t.work.coins(Math.floor(state.money))}</span>
          <span>{t.work.energy(Math.round(state.needs.energy))}</span>
          <span>{t.work.hunger(Math.round(state.needs.hunger))}</span>
        </footer>
      </div>
    </div>
  )
}

function ClaudeLine({ line }: { line: ScriptLine }) {
  if (line.kind === 'tool') {
    return (
      <p className="claude-line claude-line--tool">
        <span className="claude-dot" aria-hidden="true">
          ●
        </span>{' '}
        <b>{line.text}</b>({line.detail})
      </p>
    )
  }
  if (line.kind === 'ok') {
    return (
      <p className="claude-line claude-line--ok">
        <span aria-hidden="true">✓ </span>
        {line.text}
      </p>
    )
  }
  return <p className="claude-line">{line.text}</p>
}

const TOKEN = /(\/\/.*$|'[^']*'|\b(?:import|export|from|const|function|return|async|await|type|interface|if|for|of|new)\b|\b\d+(?:\.\d+)?\b)/g

/** Tiny syntax highlighter: comments, strings, keywords and numbers are enough for the look. */
function Highlighted({ line }: { line: string }) {
  const parts = line.split(TOKEN)
  return (
    <>
      {parts.map((part, i) => {
        if (i % 2 === 0) return part
        const kind = part.startsWith('//') ? 'comment' : part.startsWith("'") ? 'string' : /^\d/.test(part) ? 'number' : 'keyword'
        return (
          <span key={i} className={`tok-${kind}`}>
            {part}
          </span>
        )
      })}
    </>
  )
}
