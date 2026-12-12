import { createInitialState, tick, type TickContext } from '../domain/game'
import type { GameEvent, GameState } from '../domain/types'
import type { SavedGame } from './ports'

/** Offline progress is capped so a long absence cannot fast-forward the whole game. */
export const MAX_OFFLINE_MS = 8 * 60 * 60 * 1000

export interface ResumeResult {
  state: GameState
  events: GameEvent[]
  offlineMs: number
}

/** Loads a saved game (or starts a new one) and applies the time spent away. */
export function resumeGame(saved: SavedGame | null, now: number, ctx: TickContext): ResumeResult {
  if (!saved) return { state: createInitialState(), events: [], offlineMs: 0 }

  const offlineMs = Math.min(MAX_OFFLINE_MS, Math.max(0, now - saved.savedAt))
  const { state, events } = tick(saved.state, offlineMs, ctx)
  return { state, events, offlineMs }
}
