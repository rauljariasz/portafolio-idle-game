import { useEffect } from 'react'
import type { Skill } from '../../domain/types'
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
    case 'activity-finished':
      return <p className="notice">Done! Raúl is ready for the next task.</p>
    case 'pool-exhausted':
      return <p className="notice">There is nothing left to learn... for now.</p>
    case 'welcome-back':
      return (
        <p className="notice">
          Welcome back! You were away for {Math.round(event.offlineMs / 60_000)} min
          {event.skillsLearned > 0 && <> and Raúl learned {event.skillsLearned} new skill(s). Check the Quick CV.</>}
        </p>
      )
  }
}
