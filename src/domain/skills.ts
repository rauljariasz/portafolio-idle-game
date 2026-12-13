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

export const MAX_SKILL_LEVEL = 5
/** Chance that a study session learns something new rather than deepening an owned skill. */
export const NEW_SKILL_CHANCE = 0.7

export type StudyOutcome = { kind: 'new'; skill: Skill } | { kind: 'level-up'; skillId: string; level: number }

/**
 * Result of a finished study session: a new skill (weighted by rarity) or a level-up of an owned
 * skill below the max. Returns null only when every skill is owned at max level.
 */
export function rollStudyOutcome(pool: readonly Skill[], levels: Readonly<Record<string, number>>, rng: Rng): StudyOutcome | null {
  const ownedIds = Object.keys(levels)
  const hasNew = pool.some((skill) => !(skill.id in levels))
  const upgradable = ownedIds.filter((id) => (levels[id] ?? 0) < MAX_SKILL_LEVEL)
  if (!hasNew && upgradable.length === 0) return null

  const learnNew = hasNew && (upgradable.length === 0 || rng() < NEW_SKILL_CHANCE)
  if (learnNew) {
    const skill = rollSkill(pool, ownedIds, rng)
    return skill ? { kind: 'new', skill } : null
  }
  const skillId = upgradable[Math.floor(rng() * upgradable.length)] ?? upgradable[0]!
  return { kind: 'level-up', skillId, level: (levels[skillId] ?? 0) + 1 }
}
