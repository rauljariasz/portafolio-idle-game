import type { ActivityId } from '../../domain/types'
import type { Interactable } from '../../world/layout'
import { PixelIcon } from './PixelIcon'
import { ACTIVITY_ICONS, ACTIVITY_STATUS, BLOCKED_REASON } from './activities'

interface InteractionPromptProps {
  activity: ActivityId
  nearby: Interactable | null
  canStart: boolean
  touch: boolean
  onInteract: () => void
}

/** Context prompt: what Raul can do here, or what he is doing and how to stop. */
export function InteractionPrompt({ activity, nearby, canStart, touch, onInteract }: InteractionPromptProps) {
  if (activity !== 'idle') {
    return (
      <div className="panel prompt prompt--busy" role="status">
        <PixelIcon grid={ACTIVITY_ICONS[activity]} />
        <span>
          {ACTIVITY_STATUS[activity]}... <small>{touch ? 'move the joystick to stop' : 'move to stop'}</small>
        </span>
      </div>
    )
  }

  if (!nearby) return null

  const key = touch ? 'Tap' : 'E'
  return (
    <button type="button" className="panel prompt" onClick={onInteract} disabled={!canStart}>
      <PixelIcon grid={ACTIVITY_ICONS[nearby.activity]} />
      <span>{canStart ? nearby.label : BLOCKED_REASON[nearby.activity]}</span>
      {canStart && <kbd>{key}</kbd>}
    </button>
  )
}
