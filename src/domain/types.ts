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

export interface GameState {
  activity: ActivityId
  needs: Needs
  money: number
  /** Effective study seconds accumulated toward the next skill. */
  studySeconds: number
  earnedSkillIds: string[]
  playedMs: number
}

export type GameEvent =
  | { type: 'skill-learned'; skillId: string }
  | { type: 'activity-finished'; activity: ActivityId }
  | { type: 'pool-exhausted' }
