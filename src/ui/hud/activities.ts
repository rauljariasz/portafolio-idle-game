import type { ActivityId, NeedKey } from '../../domain/types'
import { ICONS } from './PixelIcon'

export const ACTIVITY_ICONS: Record<Exclude<ActivityId, 'idle'>, readonly string[]> = {
  work: ICONS.work,
  study: ICONS.study,
  eat: ICONS.eat,
  sleep: ICONS.sleep,
  family: ICONS.family,
}

/** Needs bars in display order; their labels live in the i18n messages. */
export const NEEDS: { key: NeedKey; color: string }[] = [
  { key: 'hunger', color: 'var(--need-hunger)' },
  { key: 'energy', color: 'var(--need-energy)' },
  { key: 'family', color: 'var(--need-family)' },
]
