import type { ActivityId } from '../../domain/types'
import type { Interactable } from '../../world/layout'
import { PixelIcon } from './PixelIcon'
import { useI18n } from '../i18n/LocaleProvider'
import { ACTIVITY_ICONS } from './activities'

interface InteractionPromptProps {
  activity: ActivityId
  nearby: Interactable | null
  canStart: boolean
  touch: boolean
  onInteract: () => void
}

/** Context prompt: what Raul can do here, or what he is doing and how to stop. */
export function InteractionPrompt({ activity, nearby, canStart, touch, onInteract }: InteractionPromptProps) {
  const { t } = useI18n()
  if (activity !== 'idle') {
    return (
      <div className="panel prompt prompt--busy" role="status">
        <PixelIcon grid={ACTIVITY_ICONS[activity]} />
        <span>
          {t.activityStatus[activity]}... <small>{touch ? t.stopHint.touch : t.stopHint.keyboard}</small>
        </span>
      </div>
    )
  }

  if (!nearby) return null

  const key = touch ? t.tap : 'E'
  return (
    <button type="button" className="panel prompt" onClick={onInteract} disabled={!canStart}>
      <PixelIcon grid={ACTIVITY_ICONS[nearby.activity]} />
      <span>{canStart ? t.interact[nearby.activity] : t.blocked[nearby.activity]}</span>
      {canStart && <kbd>{key}</kbd>}
    </button>
  )
}
