import type { SavedGame, SaveRepository } from '../application/ports'
import type { ActivityId, GameState, UpgradeId } from '../domain/types'
import { MAX_SKILL_LEVEL } from '../domain/skills'
import { UPGRADES } from '../domain/upgrades'

export const SAVE_KEY = 'raul-idle-dev:save'
/** v1: iteration 1-2 state. v2: adds xp, skillLevels and upgrades. */
export const SAVE_VERSION = 2

interface SaveEnvelope {
  version: number
  savedAt: number
  state: GameState
}

const ACTIVITIES: readonly ActivityId[] = ['idle', 'work', 'study', 'eat', 'sleep', 'family']
const KNOWN_UPGRADES = new Set<string>(UPGRADES.map((u) => u.id))

export function createLocalStorageSaveRepository(storage: Storage): SaveRepository {
  return {
    load() {
      const raw = storage.getItem(SAVE_KEY)
      if (!raw) return null
      try {
        return decode(JSON.parse(raw))
      } catch {
        return null
      }
    },
    save(game: SavedGame) {
      const envelope: SaveEnvelope = { version: SAVE_VERSION, savedAt: game.savedAt, state: game.state }
      storage.setItem(SAVE_KEY, JSON.stringify(envelope))
    },
    clear() {
      storage.removeItem(SAVE_KEY)
    },
  }
}

/** Validates any known save version and upgrades it to the current shape. Unknown or corrupt -> null. */
function decode(envelope: unknown): SavedGame | null {
  if (!isRecord(envelope) || typeof envelope.savedAt !== 'number' || !Number.isFinite(envelope.savedAt)) return null
  const { version, savedAt, state } = envelope
  if (version === 1) return isStateV1(state) ? { savedAt, state: migrateV1(state) } : null
  if (version === 2) return isStateV2(state) ? { savedAt, state: normalizeV2(state) } : null
  return null
}

/** Shape shared by every version so far. */
interface StateV1 {
  activity: ActivityId
  needs: GameState['needs']
  money: number
  studySeconds: number
  earnedSkillIds: string[]
  playedMs: number
}

function isStateV1(value: unknown): value is StateV1 {
  if (!isRecord(value) || !isRecord(value.needs)) return false
  const { needs } = value
  return (
    ACTIVITIES.includes(value.activity as ActivityId) &&
    [needs.hunger, needs.energy, needs.family, value.money, value.studySeconds, value.playedMs].every(isFiniteNumber) &&
    Array.isArray(value.earnedSkillIds) &&
    value.earnedSkillIds.every((id) => typeof id === 'string')
  )
}

/** v1 had no progression: every learned skill starts at level 1, no XP, no upgrades. */
function migrateV1(state: StateV1): GameState {
  const earnedSkillIds = unique(state.earnedSkillIds)
  return {
    activity: state.activity,
    needs: { hunger: state.needs.hunger, energy: state.needs.energy, family: state.needs.family },
    money: state.money,
    studySeconds: state.studySeconds,
    earnedSkillIds,
    skillLevels: Object.fromEntries(earnedSkillIds.map((id) => [id, 1])),
    xp: 0,
    upgrades: [],
    playedMs: state.playedMs,
  }
}

type StateV2 = StateV1 & { xp: number; skillLevels: Record<string, unknown>; upgrades: unknown[] }

function isStateV2(value: unknown): value is StateV2 {
  if (!isStateV1(value)) return false
  const { xp, skillLevels, upgrades } = value as StateV1 & Record<string, unknown>
  return isFiniteNumber(xp) && isRecord(skillLevels) && !Array.isArray(skillLevels) && Array.isArray(upgrades)
}

/**
 * Repairs instead of rejecting, so a slightly odd save never costs the player their progress:
 * levels are coerced into 1..MAX_SKILL_LEVEL, duplicates and unknown upgrades are dropped, xp >= 0.
 */
function normalizeV2(state: StateV2): GameState {
  const base = migrateV1(state)
  return {
    ...base,
    xp: Math.max(0, state.xp),
    skillLevels: Object.fromEntries(base.earnedSkillIds.map((id) => [id, toSkillLevel(state.skillLevels[id])])),
    upgrades: unique(state.upgrades.filter((id): id is UpgradeId => typeof id === 'string' && KNOWN_UPGRADES.has(id))),
  }
}

function toSkillLevel(value: unknown): number {
  if (!isFiniteNumber(value)) return 1
  return Math.min(MAX_SKILL_LEVEL, Math.max(1, Math.round(value)))
}

function unique<T>(items: readonly T[]): T[] {
  return [...new Set(items)]
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}
