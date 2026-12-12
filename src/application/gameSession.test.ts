import { describe, expect, it } from 'vitest'
import { createInitialState, setActivity } from '../domain/game'
import { MAX_OFFLINE_MS, resumeGame } from './gameSession'

const ctx = { rng: () => 0, skillPool: [] }
const HOUR = 60 * 60 * 1000

describe('resumeGame', () => {
  it('starts a fresh game when there is no save', () => {
    const result = resumeGame(null, 1_000, ctx)
    expect(result.state).toEqual(createInitialState())
    expect(result.offlineMs).toBe(0)
  })

  it('applies the time spent away as offline progress', () => {
    const saved = { state: setActivity(createInitialState(), 'work'), savedAt: 0 }
    const result = resumeGame(saved, HOUR, ctx)
    expect(result.offlineMs).toBe(HOUR)
    expect(result.state.money).toBeGreaterThan(0)
    expect(result.state.playedMs).toBe(HOUR)
  })

  it('caps offline progress', () => {
    const saved = { state: createInitialState(), savedAt: 0 }
    expect(resumeGame(saved, 30 * 24 * HOUR, ctx).offlineMs).toBe(MAX_OFFLINE_MS)
  })

  it('ignores clocks that went backwards', () => {
    const saved = { state: createInitialState(), savedAt: 5_000 }
    expect(resumeGame(saved, 1_000, ctx).offlineMs).toBe(0)
  })
})
