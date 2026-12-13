import { useEffect, useRef } from 'react'
import { projectsFor, type Project } from '../../content/projects'
import { CAREER_LEVELS } from '../../domain/career'
import { isUnlocked, unlockProgress, type UnlockRequirement } from '../../domain/projects'
import type { GameState } from '../../domain/types'
import { useI18n } from '../i18n/LocaleProvider'
import type { Messages } from '../i18n/messages'
import { Bar } from './Bar'
import { ICONS, PixelIcon } from './PixelIcon'

interface ProjectsPanelProps {
  state: GameState
  onClose: () => void
}

/** Real projects from the CV. Locked ones show their title and what reveals them. */
export function ProjectsPanel({ state, onClose }: ProjectsPanelProps) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const { locale, t } = useI18n()
  const projects = projectsFor(locale)

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const unlockedCount = projects.filter((p) => isUnlocked(p, state)).length

  return (
    <div className="overlay" onClick={onClose}>
      <article
        className="panel cv projects"
        role="dialog"
        aria-modal="true"
        aria-labelledby="projects-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="cv__header">
          <div>
            <h2 id="projects-title">{t.projects.title}</h2>
            <p className="cv__title">
              {t.projects.count(unlockedCount, projects.length)}
            </p>
          </div>
          <button ref={closeRef} type="button" className="btn" onClick={onClose} aria-label={t.projects.close}>
            X
          </button>
        </header>
        <ul className="projects__list">
          {projects.map((project) =>
            isUnlocked(project, state) ? (
              <UnlockedProject key={project.id} project={project} t={t} />
            ) : (
              <LockedProject key={project.id} project={project} state={state} t={t} />
            ),
          )}
        </ul>
      </article>
    </div>
  )
}

function UnlockedProject({ project, t }: { project: Project; t: Messages }) {
  return (
    <li className="project project--unlocked">
      <h3 className="project__title">{project.title}</h3>
      <p className="project__meta">
        {project.context} · {project.period}
      </p>
      <p className="project__summary">{project.summary}</p>
      <ul className="project__highlights">
        {project.highlights.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
      <ul className="chips" aria-label={t.projects.stack}>
        {project.stack.map((tech) => (
          <li key={tech} className="chip">
            {tech}
          </li>
        ))}
      </ul>
    </li>
  )
}

function LockedProject({ project, state, t }: { project: Project; state: GameState; t: Messages }) {
  const progress = unlockProgress(project.requirement, state)
  return (
    <li className="project project--locked">
      <h3 className="project__title">
        <PixelIcon grid={ICONS.lock} /> {project.title}
      </h3>
      <p className="project__lock">{requirementLabel(project.requirement, t)}</p>
      <Bar label={t.projects.progress} value={progress.current} max={progress.needed} color="var(--rarity-epic)" />
    </li>
  )
}

function requirementLabel(requirement: UnlockRequirement, t: Messages): string {
  switch (requirement.kind) {
    case 'start':
      return t.projects.fromStart
    case 'career':
      return t.projects.career(CAREER_LEVELS[requirement.level]?.title ?? 'Senior')
    case 'skills':
      return t.projects.skills(requirement.count)
  }
}
