import { CAREER_LEVELS, careerLevel } from './career'
import type { GameState } from './types'

/** What it takes to reveal a real project. Derived from progress, so nothing extra is saved. */
export type UnlockRequirement =
  | { kind: 'start' }
  | { kind: 'career'; level: number }
  | { kind: 'skills'; count: number }

export interface Unlockable {
  id: string
  requirement: UnlockRequirement
}

export function isUnlocked(project: Unlockable, state: GameState): boolean {
  const { current, needed } = unlockProgress(project.requirement, state)
  return current >= needed
}

/** Progress toward a requirement, capped at the target (career progress is measured in XP). */
export function unlockProgress(requirement: UnlockRequirement, state: GameState): { current: number; needed: number } {
  switch (requirement.kind) {
    case 'start':
      return { current: 1, needed: 1 }
    case 'career': {
      const needed = CAREER_LEVELS[requirement.level]?.xp ?? Infinity
      if (careerLevel(state.xp) >= requirement.level) return { current: needed, needed }
      return { current: Math.min(state.xp, needed), needed }
    }
    case 'skills':
      return { current: Math.min(state.earnedSkillIds.length, requirement.count), needed: requirement.count }
  }
}

/** Ids of projects locked in `before` and unlocked in `after`, in list order. */
export function newlyUnlocked(projects: readonly Unlockable[], before: GameState, after: GameState): string[] {
  return projects.filter((p) => !isUnlocked(p, before) && isUnlocked(p, after)).map((p) => p.id)
}
