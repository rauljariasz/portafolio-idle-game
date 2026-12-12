import type { SavedGame, SaveRepository } from '../application/ports'
import type { ActivityId, GameState } from '../domain/types'

export const SAVE_KEY = 'raul-idle-dev:save'
const SAVE_VERSION = 1

interface SaveEnvelope {
  version: number
  savedAt: number
  state: GameState
}

const ACTIVITIES: readonly ActivityId[] = ['idle', 'work', 'study', 'eat', 'sleep', 'family']

export function createLocalStorageSaveRepository(storage: Storage): SaveRepository {
  return {
    load() {
      const raw = storage.getItem(SAVE_KEY)
      if (!raw) return null
      try {
        const envelope: unknown = JSON.parse(raw)
        if (!isEnvelope(envelope) || envelope.version !== SAVE_VERSION) return null
        return { state: envelope.state, savedAt: envelope.savedAt }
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

function isEnvelope(value: unknown): value is SaveEnvelope {
  if (!isRecord(value)) return false
  return typeof value.version === 'number' && typeof value.savedAt === 'number' && isGameState(value.state)
}

function isGameState(value: unknown): value is GameState {
  if (!isRecord(value) || !isRecord(value.needs)) return false
  const { needs } = value
  return (
    ACTIVITIES.includes(value.activity as ActivityId) &&
    [needs.hunger, needs.energy, needs.family, value.money, value.studySeconds, value.playedMs].every(
      (n) => typeof n === 'number' && Number.isFinite(n),
    ) &&
    Array.isArray(value.earnedSkillIds) &&
    value.earnedSkillIds.every((id) => typeof id === 'string')
  )
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}
