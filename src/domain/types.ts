export type NeedKey = 'hunger' | 'energy' | 'family'
export type Needs = Record<NeedKey, number>

export type ActivityId = 'idle' | 'work' | 'study' | 'eat' | 'sleep' | 'family'

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary'
export type SkillCategory =
  | 'programming'
  | 'ai-tools'
  | 'ai-engineering'
  | 'cloud-devops'
  | 'architecture'

export interface Skill {
  id: string
  name: string
  category: SkillCategory
  rarity: Rarity
}

/** Returns a float in [0, 1). Injected so game rules stay deterministic in tests. */
export type Rng = () => number

export type UpgradeId =
  | 'mechanical-keyboard'
  | 'ergonomic-chair'
  | 'second-monitor'
  | 'online-courses'
  | 'coffee-machine'
  | 'meal-prep'
  | 'family-car'

export interface GameState {
  activity: ActivityId
  needs: Needs
  money: number
  /** Effective study seconds accumulated toward the next study outcome. */
  studySeconds: number
  /** In-game skills in the order they were learned. */
  earnedSkillIds: string[]
  /** Level (1..MAX_SKILL_LEVEL) of every in-game skill in `earnedSkillIds`. */
  skillLevels: Record<string, number>
  /** Career experience; the title is derived from it. */
  xp: number
  upgrades: readonly UpgradeId[]
  playedMs: number
}

export type GameEvent =
  | { type: 'skill-learned'; skillId: string }
  | { type: 'skill-leveled'; skillId: string; level: number }
  | { type: 'career-up'; level: number }
  | { type: 'activity-finished'; activity: ActivityId }
  | { type: 'pool-exhausted' }
