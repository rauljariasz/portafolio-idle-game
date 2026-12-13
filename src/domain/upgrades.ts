import type { GameState, NeedKey, Needs, UpgradeId } from './types'

export interface Modifiers {
  workIncome: number
  studySpeed: number
  /** Multiplier on how fast each need decays (lower is better). */
  decay: Needs
  /** Multiplier on how fast each need restores (higher is better). */
  restore: Needs
}

export interface Upgrade {
  id: UpgradeId
  name: string
  description: string
  cost: number
  effects: { workIncome?: number; studySpeed?: number; decay?: Partial<Needs>; restore?: Partial<Needs> }
}

export const UPGRADES: readonly Upgrade[] = [
  { id: 'mechanical-keyboard', name: 'Mechanical keyboard', description: '+10% coins from work', cost: 120, effects: { workIncome: 1.1 } },
  { id: 'ergonomic-chair', name: 'Ergonomic chair', description: '+15% coins from work', cost: 250, effects: { workIncome: 1.15 } },
  { id: 'online-courses', name: 'Online courses', description: 'Study 30% faster', cost: 300, effects: { studySpeed: 1.3 } },
  { id: 'second-monitor', name: 'Second monitor', description: '+25% coins from work', cost: 500, effects: { workIncome: 1.25 } },
  { id: 'meal-prep', name: 'Meal prep', description: 'Hunger drops 25% slower', cost: 600, effects: { decay: { hunger: 0.75 } } },
  { id: 'coffee-machine', name: 'Coffee machine', description: 'Energy drops 25% slower', cost: 800, effects: { decay: { energy: 0.75 } } },
  { id: 'family-car', name: 'Family car', description: 'Family walks restore 50% faster', cost: 1500, effects: { restore: { family: 1.5 } } },
]

const NEED_KEYS: readonly NeedKey[] = ['hunger', 'energy', 'family']
const UPGRADES_BY_ID = new Map(UPGRADES.map((u) => [u.id, u]))

/** Combined multipliers of the owned upgrades. Effects stack multiplicatively. */
export function modifiers(owned: readonly UpgradeId[]): Modifiers {
  const result: Modifiers = {
    workIncome: 1,
    studySpeed: 1,
    decay: { hunger: 1, energy: 1, family: 1 },
    restore: { hunger: 1, energy: 1, family: 1 },
  }
  for (const id of owned) {
    const effects = UPGRADES_BY_ID.get(id)?.effects
    if (!effects) continue
    result.workIncome *= effects.workIncome ?? 1
    result.studySpeed *= effects.studySpeed ?? 1
    for (const key of NEED_KEYS) {
      result.decay[key] *= effects.decay?.[key] ?? 1
      result.restore[key] *= effects.restore?.[key] ?? 1
    }
  }
  return result
}

export type BuyResult = { ok: true; state: GameState } | { ok: false; reason: 'unknown' | 'owned' | 'insufficient-coins' }

export function buyUpgrade(state: GameState, id: UpgradeId): BuyResult {
  const upgrade = UPGRADES_BY_ID.get(id)
  if (!upgrade) return { ok: false, reason: 'unknown' }
  if (state.upgrades.includes(id)) return { ok: false, reason: 'owned' }
  if (state.money < upgrade.cost) return { ok: false, reason: 'insufficient-coins' }
  return { ok: true, state: { ...state, money: state.money - upgrade.cost, upgrades: [...state.upgrades, id] } }
}
