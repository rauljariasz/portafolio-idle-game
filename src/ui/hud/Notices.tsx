import { useEffect } from 'react'
import { PROJECTS } from '../../content/projects'
import { CAREER_LEVELS } from '../../domain/career'
import type { Skill } from '../../domain/types'
import { UPGRADES } from '../../domain/upgrades'
import type { GameNotice } from '../useGame'

const NOTICE_MS = 4500

interface NoticesProps {
  notices: GameNotice[]
  findSkill: (id: string) => Skill | undefined
  onDismiss: (id: number) => void
}

export function Notices({ notices, findSkill, onDismiss }: NoticesProps) {
  return (
    <div className="notices" role="status" aria-live="polite">
      {notices.map((notice) => (
        <Notice key={notice.id} notice={notice} findSkill={findSkill} onDismiss={onDismiss} />
      ))}
    </div>
  )
}

function Notice({ notice, findSkill, onDismiss }: { notice: GameNotice } & Omit<NoticesProps, 'notices'>) {
  useEffect(() => {
    const id = window.setTimeout(() => onDismiss(notice.id), NOTICE_MS)
    return () => window.clearTimeout(id)
  }, [notice.id, onDismiss])

  const { event } = notice
  switch (event.type) {
    case 'skill-learned': {
      const skill = findSkill(event.skillId)
      return (
        <p className={`notice notice--${skill?.rarity ?? 'common'}`}>
          New skill: <strong>{skill?.name ?? event.skillId}</strong> <small>({skill?.rarity})</small>
        </p>
      )
    }
    case 'skill-leveled': {
      const skill = findSkill(event.skillId)
      return (
        <p className={`notice notice--${skill?.rarity ?? 'common'}`}>
          <strong>{skill?.name ?? event.skillId}</strong> reached level {event.level}
        </p>
      )
    }
    case 'career-up':
      return (
        <p className="notice notice--legendary">
          Promoted! Raúl is now <strong>{CAREER_LEVELS[event.level]?.title}</strong>. Work pays more.
        </p>
      )
    case 'project-unlocked':
      return (
        <p className="notice notice--epic">
          Project unlocked: <strong>{PROJECTS.find((p) => p.id === event.projectId)?.title}</strong>. Open Projects to read it.
        </p>
      )
    case 'upgrade-bought':
      return <p className="notice">Bought: {UPGRADES.find((u) => u.id === event.upgrade)?.name}</p>
    case 'activity-finished':
      return <p className="notice">Done! Raúl is ready for the next task.</p>
    case 'pool-exhausted':
      return <p className="notice">There is nothing left to learn... for now.</p>
    case 'welcome-back':
      return (
        <p className="notice">
          Welcome back! You were away for {Math.round(event.offlineMs / 60_000)} min
          {(event.skillsLearned > 0 || event.levelUps > 0) && (
            <>
              . Raúl learned {event.skillsLearned} new skill(s) and leveled up {event.levelUps}. Check the Quick CV.
            </>
          )}
        </p>
      )
  }
}
