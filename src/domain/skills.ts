import type { Rarity, Rng, Skill } from './types'

export const RARITY_WEIGHTS: Record<Rarity, number> = {
  common: 60,
  rare: 25,
  epic: 12,
  legendary: 3,
}

/** Picks a not-yet-owned skill, weighted by rarity. Returns null when the pool is exhausted. */
export function rollSkill(pool: readonly Skill[], ownedIds: readonly string[], rng: Rng): Skill | null {
  const owned = new Set(ownedIds)
  const available = pool.filter((skill) => !owned.has(skill.id))
  if (available.length === 0) return null

  const total = available.reduce((sum, skill) => sum + RARITY_WEIGHTS[skill.rarity], 0)
  let target = rng() * total
  for (const skill of available) {
    target -= RARITY_WEIGHTS[skill.rarity]
    if (target < 0) return skill
  }
  return available[available.length - 1] ?? null
}
