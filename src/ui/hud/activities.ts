import type { ActivityId, NeedKey } from '../../domain/types'
import { ICONS } from './PixelIcon'

export const ACTIVITY_STATUS: Record<ActivityId, string> = {
  idle: 'Exploring the neighborhood',
  work: 'Shipping code',
  study: 'Studying',
  eat: 'Eating',
  sleep: 'Sleeping',
  family: 'Out with the family',
}

export const ACTIVITY_ICONS: Record<Exclude<ActivityId, 'idle'>, readonly string[]> = {
  work: ICONS.work,
  study: ICONS.study,
  eat: ICONS.eat,
  sleep: ICONS.sleep,
  family: ICONS.family,
}

/** Why a restoring activity cannot start yet. */
export const BLOCKED_REASON: Partial<Record<ActivityId, string>> = {
  eat: 'Not hungry right now',
  sleep: 'Not tired yet',
  family: 'Family time is full',
}

export const NEEDS: { key: NeedKey; label: string; color: string }[] = [
  { key: 'hunger', label: 'Hunger', color: 'var(--need-hunger)' },
  { key: 'energy', label: 'Energy', color: 'var(--need-energy)' },
  { key: 'family', label: 'Family', color: 'var(--need-family)' },
]
