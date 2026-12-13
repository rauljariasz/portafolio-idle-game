import { useEffect, useRef } from 'react'
import { PROJECTS, type Project } from '../../content/projects'
import { CAREER_LEVELS } from '../../domain/career'
import { isUnlocked, unlockProgress, type UnlockRequirement } from '../../domain/projects'
import type { GameState } from '../../domain/types'
import { Bar } from './Bar'
import { ICONS, PixelIcon } from './PixelIcon'

interface ProjectsPanelProps {
  state: GameState
  onClose: () => void
}

/** Real projects from the CV. Locked ones show their title and what reveals them. */
export function ProjectsPanel({ state, onClose }: ProjectsPanelProps) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const unlockedCount = PROJECTS.filter((p) => isUnlocked(p, state)).length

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
            <h2 id="projects-title">Projects</h2>
            <p className="cv__title">
              {unlockedCount} of {PROJECTS.length} unlocked · real work, revealed as Raúl grows
            </p>
          </div>
          <button ref={closeRef} type="button" className="btn" onClick={onClose} aria-label="Close projects">
            X
          </button>
        </header>
        <ul className="projects__list">
          {PROJECTS.map((project) =>
            isUnlocked(project, state) ? (
              <UnlockedProject key={project.id} project={project} />
            ) : (
              <LockedProject key={project.id} project={project} state={state} />
            ),
          )}
        </ul>
      </article>
    </div>
  )
}

function UnlockedProject({ project }: { project: Project }) {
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
      <ul className="chips" aria-label="Stack">
        {project.stack.map((tech) => (
          <li key={tech} className="chip">
            {tech}
          </li>
        ))}
      </ul>
    </li>
  )
}

function LockedProject({ project, state }: { project: Project; state: GameState }) {
  const progress = unlockProgress(project.requirement, state)
  return (
    <li className="project project--locked">
      <h3 className="project__title">
        <PixelIcon grid={ICONS.lock} /> {project.title}
      </h3>
      <p className="project__lock">{requirementLabel(project.requirement)}</p>
      <Bar label="Progress" value={progress.current} max={progress.needed} color="var(--rarity-epic)" />
    </li>
  )
}

function requirementLabel(requirement: UnlockRequirement): string {
  switch (requirement.kind) {
    case 'start':
      return 'Available from the start'
    case 'career':
      return `Unlocks when Raúl becomes ${CAREER_LEVELS[requirement.level]?.title ?? 'senior enough'} (work or study to earn XP)`
    case 'skills':
      return `Unlocks after learning ${requirement.count} in-game skills (study at the bookshelf)`
  }
}
