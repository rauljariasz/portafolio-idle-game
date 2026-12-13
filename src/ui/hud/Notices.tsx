import { useEffect } from 'react'
import { projectsFor } from '../../content/projects'
import { CAREER_LEVELS } from '../../domain/career'
import type { Skill } from '../../domain/types'
import { useI18n } from '../i18n/LocaleProvider'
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
  const { locale, t } = useI18n()

  const { event } = notice
  switch (event.type) {
    case 'skill-learned': {
      const skill = findSkill(event.skillId)
      return (
        <p className={`notice notice--${skill?.rarity ?? 'common'}`}>
          {t.notices.newSkill} <strong>{skill?.name ?? event.skillId}</strong> <small>({t.rarity[skill?.rarity ?? 'common']})</small>
        </p>
      )
    }
    case 'skill-leveled': {
      const skill = findSkill(event.skillId)
      return (
        <p className={`notice notice--${skill?.rarity ?? 'common'}`}>
          <strong>{skill?.name ?? event.skillId}</strong> {t.notices.leveled(event.level)}
        </p>
      )
    }
    case 'career-up':
      return (
        <p className="notice notice--legendary">
          {t.notices.promoted} <strong>{CAREER_LEVELS[event.level]?.title}</strong>
          {t.notices.promotedTail}
        </p>
      )
    case 'project-unlocked':
      return (
        <p className="notice notice--epic">
          {t.notices.projectUnlocked} <strong>{projectsFor(locale).find((p) => p.id === event.projectId)?.title}</strong>
          {t.notices.projectTail}
        </p>
      )
    case 'upgrade-bought':
      return <p className="notice">{t.notices.bought(t.upgrades[event.upgrade].name)}</p>
    case 'activity-finished':
      return <p className="notice">{t.notices.finished}</p>
    case 'pool-exhausted':
      return <p className="notice">{t.notices.poolExhausted}</p>
    case 'welcome-back':
      return (
        <p className="notice">
          {t.notices.welcomeBack(Math.round(event.offlineMs / 60_000))}
          {(event.skillsLearned > 0 || event.levelUps > 0) && (
            <>{t.notices.offlineGains(event.skillsLearned, event.levelUps)}</>
          )}
        </p>
      )
  }
}
