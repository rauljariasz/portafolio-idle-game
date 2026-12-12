import { describe, expect, it } from 'vitest'
import { createInitialState, setActivity } from '../domain/game'
import { SAVE_KEY, createLocalStorageSaveRepository } from './localStorageSaveRepository'

function memoryStorage(): Storage {
  const data = new Map<string, string>()
  return {
    get length() { return data.size },
    clear: () => data.clear(),
    getItem: (k) => data.get(k) ?? null,
    key: (i) => [...data.keys()][i] ?? null,
    removeItem: (k) => void data.delete(k),
    setItem: (k, v) => void data.set(k, v),
  }
}

describe('localStorage save repository', () => {
  it('round-trips a saved game', () => {
    const repo = createLocalStorageSaveRepository(memoryStorage())
    const game = { state: { ...setActivity(createInitialState(), 'study'), earnedSkillIds: ['rust'] }, savedAt: 42 }
    repo.save(game)
    expect(repo.load()).toEqual(game)
  })

  it('stores a versioned envelope', () => {
    const storage = memoryStorage()
    createLocalStorageSaveRepository(storage).save({ state: createInitialState(), savedAt: 1 })
    expect(JSON.parse(storage.getItem(SAVE_KEY) ?? '{}')).toMatchObject({ version: 1, savedAt: 1 })
  })

  it('returns null when nothing is saved', () => {
    expect(createLocalStorageSaveRepository(memoryStorage()).load()).toBeNull()
  })

  it.each([
    ['invalid JSON', '{nope'],
    ['unknown version', JSON.stringify({ version: 99, savedAt: 1, state: createInitialState() })],
    ['malformed state', JSON.stringify({ version: 1, savedAt: 1, state: { needs: 'x' } })],
  ])('returns null for %s', (_label, raw) => {
    const storage = memoryStorage()
    storage.setItem(SAVE_KEY, raw)
    expect(createLocalStorageSaveRepository(storage).load()).toBeNull()
  })

  it('clears the save', () => {
    const repo = createLocalStorageSaveRepository(memoryStorage())
    repo.save({ state: createInitialState(), savedAt: 1 })
    repo.clear()
    expect(repo.load()).toBeNull()
  })
})
