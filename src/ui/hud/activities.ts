import type { ActivityId, NeedKey } from '../../domain/types'
import { ICONS } from './PixelIcon'

export interface ActionMeta {
  id: Exclude<ActivityId, 'idle'>
  label: string
  hotkey: string
  icon: readonly string[]
}

export const ACTIONS: ActionMeta[] = [
  { id: 'work', label: 'Work', hotkey: '1', icon: ICONS.work },
  { id: 'study', label: 'Study', hotkey: '2', icon: ICONS.study },
  { id: 'eat', label: 'Eat', hotkey: '3', icon: ICONS.eat },
  { id: 'sleep', label: 'Sleep', hotkey: '4', icon: ICONS.sleep },
  { id: 'family', label: 'Family walk', hotkey: '5', icon: ICONS.family },
]

export const ACTIVITY_STATUS: Record<ActivityId, string> = {
  idle: 'Waiting for orders...',
  work: 'Shipping code',
  study: 'Studying',
  eat: 'Eating',
  sleep: 'Sleeping',
  family: 'Out with the family',
}

export const NEEDS: { key: NeedKey; label: string; color: string }[] = [
  { key: 'hunger', label: 'Hunger', color: 'var(--need-hunger)' },
  { key: 'energy', label: 'Energy', color: 'var(--need-energy)' },
  { key: 'family', label: 'Family', color: 'var(--need-family)' },
]
