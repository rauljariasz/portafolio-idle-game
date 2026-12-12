import type { GameState } from '../domain/types'

export interface SavedGame {
  state: GameState
  /** Epoch milliseconds when the game was saved. */
  savedAt: number
}

/** Persistence port. Implementations must never throw on corrupt data: return null instead. */
export interface SaveRepository {
  load(): SavedGame | null
  save(game: SavedGame): void
  clear(): void
}
