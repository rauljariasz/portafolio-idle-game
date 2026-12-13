import { useEffect, useRef } from 'react'
import { BASE_SKILL_GROUPS, EXPERIENCE, PROFILE } from '../../content/cv'
import type { Rarity, Skill } from '../../domain/types'

const RARITY_ORDER: Rarity[] = ['legendary', 'epic', 'rare', 'common']

interface CvPanelProps {
  earnedSkills: Skill[]
  skillLevels: Readonly<Record<string, number>>
  onClose: () => void
  onReset: () => void
}

export function CvPanel({ earnedSkills, skillLevels, onClose, onReset }: CvPanelProps) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const sorted = [...earnedSkills].sort(
    (a, b) => RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity) || a.name.localeCompare(b.name),
  )

  return (
    <div className="overlay" onClick={onClose}>
      <article
        className="panel cv"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cv-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="cv__header">
          <div>
            <h2 id="cv-title">{PROFILE.name}</h2>
            <p className="cv__title">
              {PROFILE.title} · {PROFILE.location}
            </p>
          </div>
          <button ref={closeRef} type="button" className="btn" onClick={onClose} aria-label="Close CV">
            X
          </button>
        </header>

        <p className="cv__summary">{PROFILE.summary}</p>
        <p>
          <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
            LinkedIn profile
          </a>
        </p>

        <h3>Real skills</h3>
        {BASE_SKILL_GROUPS.map((group) => (
          <div key={group.title} className="cv__group">
            <h4>{group.title}</h4>
            <ul className="chips">
              {group.skills.map((skill) => (
                <li key={skill} className="chip">
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        ))}

        <h3>Learned in-game</h3>
        <p className="cv__note">Randomly unlocked by studying in this game. Not part of the real CV.</p>
        {sorted.length === 0 ? (
          <p className="cv__empty">Nothing yet. Press Study to learn something new.</p>
        ) : (
          <ul className="chips">
            {sorted.map((skill) => (
              <li key={skill.id} className={`chip chip--${skill.rarity}`} title={skill.rarity}>
                {skill.name} <span className="chip__level">Lv {skillLevels[skill.id] ?? 1}</span>
              </li>
            ))}
          </ul>
        )}

        <h3>Experience</h3>
        {EXPERIENCE.map((job) => (
          <section key={job.company} className="cv__job">
            <h4>{job.company}</h4>
            <p className="cv__title">
              {job.role} · {job.period}
            </p>
            <ul>
              {job.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            {job.stack && <p className="cv__stack">Stack: {job.stack.join(', ')}</p>}
          </section>
        ))}

        <footer className="cv__footer">
          <button
            type="button"
            className="btn btn--danger"
            onClick={() => {
              if (window.confirm('Delete your saved progress and start over?')) onReset()
            }}
          >
            Reset progress
          </button>
        </footer>
      </article>
    </div>
  )
}
