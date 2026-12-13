import { useEffect, useRef } from 'react'
import { cvFor } from '../../content/cv'
import { useI18n } from '../i18n/LocaleProvider'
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
  const { locale, t } = useI18n()
  const { profile, skillGroups, experience } = cvFor(locale)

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
            <h2 id="cv-title">{profile.name}</h2>
            <p className="cv__title">
              {profile.title} · {profile.location}
            </p>
          </div>
          <button ref={closeRef} type="button" className="btn" onClick={onClose} aria-label={t.cv.close}>
            X
          </button>
        </header>

        <p className="cv__summary">{profile.summary}</p>
        <p>
          <a href={profile.linkedin} target="_blank" rel="noreferrer">
            {t.cv.linkedin}
          </a>
        </p>

        <h3>{t.cv.realSkills}</h3>
        {skillGroups.map((group) => (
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

        <h3>{t.cv.learned}</h3>
        <p className="cv__note">{t.cv.learnedNote}</p>
        {sorted.length === 0 ? (
          <p className="cv__empty">{t.cv.empty}</p>
        ) : (
          <ul className="chips">
            {sorted.map((skill) => (
              <li key={skill.id} className={`chip chip--${skill.rarity}`} title={t.rarity[skill.rarity]}>
                {skill.name} <span className="chip__level">{t.cv.level(skillLevels[skill.id] ?? 1)}</span>
              </li>
            ))}
          </ul>
        )}

        <h3>{t.cv.experience}</h3>
        {experience.map((job) => (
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
            {job.stack && <p className="cv__stack">{t.cv.stack}: {job.stack.join(', ')}</p>}
          </section>
        ))}

        <footer className="cv__footer">
          <button
            type="button"
            className="btn btn--danger"
            onClick={() => {
              if (window.confirm(t.cv.resetConfirm)) onReset()
            }}
          >
            {t.cv.reset}
          </button>
        </footer>
      </article>
    </div>
  )
}
