import { describe, expect, it } from 'vitest'
import { createInitialState, setActivity } from '../domain/game'
import { MAX_SKILL_LEVEL } from '../domain/skills'
import { SAVE_KEY, SAVE_VERSION, createLocalStorageSaveRepository } from './localStorageSaveRepository'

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
    const game = { state: { ...setActivity(createInitialState(), 'study'), earnedSkillIds: ['rust'], skillLevels: { rust: 1 } }, savedAt: 42 }
    repo.save(game)
    expect(repo.load()).toEqual(game)
  })

  it('stores a versioned envelope', () => {
    const storage = memoryStorage()
    createLocalStorageSaveRepository(storage).save({ state: createInitialState(), savedAt: 1 })
    expect(JSON.parse(storage.getItem(SAVE_KEY) ?? '{}')).toMatchObject({ version: SAVE_VERSION, savedAt: 1 })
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

describe('save migrations', () => {
  const v1State = {
    activity: 'study',
    needs: { hunger: 40, energy: 70, family: 55 },
    money: 321.5,
    studySeconds: 12,
    earnedSkillIds: ['rust', 'evals'],
    playedMs: 99_000,
  }

  it('migrates a v1 save to the current shape without losing progress', () => {
    const storage = memoryStorage()
    storage.setItem(SAVE_KEY, JSON.stringify({ version: 1, savedAt: 5, state: v1State }))
    expect(createLocalStorageSaveRepository(storage).load()).toEqual({
      savedAt: 5,
      state: { ...v1State, skillLevels: { rust: 1, evals: 1 }, xp: 0, upgrades: [] },
    })
  })

  it('writes the current version after loading a v1 save', () => {
    const storage = memoryStorage()
    storage.setItem(SAVE_KEY, JSON.stringify({ version: 1, savedAt: 5, state: v1State }))
    const repo = createLocalStorageSaveRepository(storage)
    repo.save(repo.load()!)
    expect(JSON.parse(storage.getItem(SAVE_KEY) ?? '{}').version).toBe(SAVE_VERSION)
  })

  it('round-trips progression fields', () => {
    const repo = createLocalStorageSaveRepository(memoryStorage())
    const game = {
      savedAt: 9,
      state: { ...createInitialState(), xp: 2500, earnedSkillIds: ['rust'], skillLevels: { rust: 4 }, upgrades: ['coffee-machine', 'family-car'] as const },
    }
    repo.save(game)
    expect(repo.load()).toEqual(game)
  })

  it('drops upgrades it does not know instead of discarding the whole save', () => {
    const storage = memoryStorage()
    const state = { ...createInitialState(), upgrades: ['coffee-machine', 'jetpack'] }
    storage.setItem(SAVE_KEY, JSON.stringify({ version: SAVE_VERSION, savedAt: 1, state }))
    expect(createLocalStorageSaveRepository(storage).load()?.state.upgrades).toEqual(['coffee-machine'])
  })

  it.each([
    ['missing level', {}, 1],
    ['non-numeric level', { rust: 'max' }, 1],
    ['level 0', { rust: 0 }, 1],
    ['negative level', { rust: -3 }, 1],
    ['level above max', { rust: 9 }, MAX_SKILL_LEVEL],
    ['fractional level', { rust: 2.6 }, 3],
  ])('repairs a skill with %s instead of discarding the save', (_label, skillLevels, expected) => {
    const storage = memoryStorage()
    const state = { ...createInitialState(), earnedSkillIds: ['rust'], skillLevels }
    storage.setItem(SAVE_KEY, JSON.stringify({ version: SAVE_VERSION, savedAt: 1, state }))
    expect(createLocalStorageSaveRepository(storage).load()?.state.skillLevels).toEqual({ rust: expected })
  })

  it('removes duplicate skills and upgrades, and negative xp', () => {
    const storage = memoryStorage()
    const state = { ...createInitialState(), xp: -50, earnedSkillIds: ['rust', 'rust'], skillLevels: { rust: 2 }, upgrades: ['family-car', 'family-car'] }
    storage.setItem(SAVE_KEY, JSON.stringify({ version: SAVE_VERSION, savedAt: 1, state }))
    const loaded = createLocalStorageSaveRepository(storage).load()?.state
    expect(loaded).toMatchObject({ xp: 0, earnedSkillIds: ['rust'], skillLevels: { rust: 2 }, upgrades: ['family-car'] })
  })

  it('removes duplicate skills from a v1 save', () => {
    const storage = memoryStorage()
    storage.setItem(SAVE_KEY, JSON.stringify({ version: 1, savedAt: 1, state: { ...v1State, earnedSkillIds: ['rust', 'rust'] } }))
    expect(createLocalStorageSaveRepository(storage).load()?.state.earnedSkillIds).toEqual(['rust'])
  })

  it.each([
    ['non-numeric xp', { ...createInitialState(), xp: 'lots' }],
    ['skillLevels as an array', { ...createInitialState(), skillLevels: [] }],
  ])('returns null for a current-version save with %s', (_label, state) => {
    const storage = memoryStorage()
    storage.setItem(SAVE_KEY, JSON.stringify({ version: SAVE_VERSION, savedAt: 1, state }))
    expect(createLocalStorageSaveRepository(storage).load()).toBeNull()
  })

  it('returns null for a version from the future', () => {
    const storage = memoryStorage()
    storage.setItem(SAVE_KEY, JSON.stringify({ version: SAVE_VERSION + 1, savedAt: 1, state: createInitialState() }))
    expect(createLocalStorageSaveRepository(storage).load()).toBeNull()
  })
})
