import { describe, expect, it } from 'vitest'
import {
  NEED_MAX,
  STUDY_SECONDS_PER_SKILL,
  canStartActivity,
  createInitialState,
  efficiency,
  setActivity,
  tick,
} from './game'
import { MAX_SKILL_LEVEL } from './skills'
import type { GameState, Skill } from './types'
import { incomeMultiplier } from './career'

const pool: Skill[] = [
  { id: 'rust', name: 'Rust', category: 'programming', rarity: 'common' },
  { id: 'evals', name: 'LLM Evals', category: 'ai-engineering', rarity: 'rare' },
]
const ctx = { rng: () => 0, skillPool: pool }
const SECOND = 1000
const MINUTE = 60 * SECOND

const withNeeds = (needs: Partial<GameState['needs']>): GameState => ({
  ...createInitialState(),
  needs: { ...createInitialState().needs, ...needs },
})

describe('needs', () => {
  it('start full and decay while idle', () => {
    const start = createInitialState()
    expect(start.needs).toEqual({ hunger: NEED_MAX, energy: NEED_MAX, family: NEED_MAX })
    const { state } = tick(start, 5 * MINUTE, ctx)
    expect(state.needs.hunger).toBeLessThan(NEED_MAX)
    expect(state.needs.energy).toBeLessThan(NEED_MAX)
    expect(state.needs.family).toBeLessThan(NEED_MAX)
  })

  it('never drop below zero', () => {
    const { state } = tick(createInitialState(), 48 * 60 * MINUTE, ctx)
    expect(state.needs).toEqual({ hunger: 0, energy: 0, family: 0 })
  })
})

describe('restoring activities', () => {
  it.each([
    ['eat', 'hunger'],
    ['sleep', 'energy'],
    ['family', 'family'],
  ] as const)('%s restores %s and returns to idle when full', (activity, need) => {
    const hungry = setActivity(withNeeds({ [need]: 10 }), activity)
    const { state, events } = tick(hungry, 3 * MINUTE, ctx)
    // It reached max, then decayed slightly for the rest of the tick while idle.
    expect(state.needs[need]).toBeGreaterThan(90)
    expect(state.activity).toBe('idle')
    expect(events).toContainEqual({ type: 'activity-finished', activity })
  })
})

describe('work', () => {
  it('earns money while working', () => {
    const { state } = tick(setActivity(createInitialState(), 'work'), 10 * SECOND, ctx)
    expect(state.money).toBeGreaterThan(0)
  })

  it('earns less when needs are low', () => {
    const rested = tick(setActivity(createInitialState(), 'work'), 10 * SECOND, ctx).state
    const tired = tick(setActivity(withNeeds({ energy: 0 }), 'work'), 10 * SECOND, ctx).state
    expect(tired.money).toBeLessThan(rested.money)
  })
})

describe('efficiency', () => {
  it('is 1 with healthy needs and drops when any need is low', () => {
    expect(efficiency(createInitialState().needs)).toBe(1)
    expect(efficiency({ hunger: 100, energy: 0, family: 100 })).toBeLessThan(0.5)
  })
})

describe('study', () => {
  it('learns a random skill from the pool after a full study session', () => {
    const studying = setActivity(createInitialState(), 'study')
    const { state, events } = tick(studying, STUDY_SECONDS_PER_SKILL * SECOND, ctx)
    expect(state.earnedSkillIds).toEqual(['rust'])
    expect(events).toContainEqual({ type: 'skill-learned', skillId: 'rust' })
  })

  it('does not learn anything before the session completes', () => {
    const studying = setActivity(createInitialState(), 'study')
    const { state } = tick(studying, (STUDY_SECONDS_PER_SKILL / 2) * SECOND, ctx)
    expect(state.earnedSkillIds).toEqual([])
    expect(state.studySeconds).toBeGreaterThan(0)
  })

  it('stops studying only when every skill is owned at max level', () => {
    const studying = {
      ...setActivity(createInitialState(), 'study'),
      earnedSkillIds: ['rust', 'evals'],
      skillLevels: { rust: MAX_SKILL_LEVEL, evals: MAX_SKILL_LEVEL },
    }
    const { state, events } = tick(studying, STUDY_SECONDS_PER_SKILL * SECOND, ctx)
    expect(state.activity).toBe('idle')
    expect(events).toContainEqual({ type: 'pool-exhausted' })
  })
})

describe('tick', () => {
  it('is pure: does not mutate the input state', () => {
    const start = setActivity(createInitialState(), 'work')
    const snapshot = structuredClone(start)
    tick(start, MINUTE, ctx)
    expect(start).toEqual(snapshot)
  })

  it('accumulates played time', () => {
    const { state } = tick(createInitialState(), 1500, ctx)
    expect(state.playedMs).toBe(1500)
  })
})

describe('canStartActivity', () => {
  it('blocks restoring activities when the need is almost full', () => {
    expect(canStartActivity(createInitialState(), 'eat')).toBe(false)
    expect(canStartActivity(withNeeds({ hunger: 50 }), 'eat')).toBe(true)
    expect(canStartActivity(withNeeds({ energy: 99 }), 'sleep')).toBe(false)
    expect(canStartActivity(withNeeds({ family: 10 }), 'family')).toBe(true)
  })

  it('always allows work and study', () => {
    expect(canStartActivity(createInitialState(), 'work')).toBe(true)
    expect(canStartActivity(withNeeds({ energy: 0 }), 'study')).toBe(true)
  })
})

describe('study levels', () => {
  it('records new skills at level 1', () => {
    const { state } = tick(setActivity(createInitialState(), 'study'), STUDY_SECONDS_PER_SKILL * SECOND, ctx)
    expect(state.skillLevels).toEqual({ rust: 1 })
  })

  it('levels up an owned skill instead of repeating it', () => {
    const owned = { ...setActivity(createInitialState(), 'study'), earnedSkillIds: ['rust', 'evals'], skillLevels: { rust: 1, evals: 1 } }
    const { state, events } = tick(owned, STUDY_SECONDS_PER_SKILL * SECOND, ctx)
    expect(state.skillLevels).toEqual({ rust: 2, evals: 1 })
    expect(state.earnedSkillIds).toEqual(['rust', 'evals'])
    expect(events).toContainEqual({ type: 'skill-leveled', skillId: 'rust', level: 2 })
  })
})

describe('career', () => {
  it('earns XP while working and studying, not while idle', () => {
    expect(tick(setActivity(createInitialState(), 'work'), 10 * SECOND, ctx).state.xp).toBeGreaterThan(0)
    expect(tick(setActivity(createInitialState(), 'study'), 10 * SECOND, ctx).state.xp).toBeGreaterThan(0)
    expect(tick(createInitialState(), 10 * SECOND, ctx).state.xp).toBe(0)
  })

  it('announces a promotion when crossing a level threshold', () => {
    const almost = { ...setActivity(createInitialState(), 'work'), xp: 599.5 }
    const { events } = tick(almost, 2 * SECOND, ctx)
    expect(events).toContainEqual({ type: 'career-up', level: 1 })
  })

  it('pays more per second after a promotion', () => {
    const junior = tick(setActivity(createInitialState(), 'work'), SECOND, ctx).state.money
    const senior = tick({ ...setActivity(createInitialState(), 'work'), xp: 2000 }, SECOND, ctx).state.money
    expect(senior / junior).toBeCloseTo(incomeMultiplier(2000))
  })
})

describe('upgrades in the loop', () => {
  it('boost work income', () => {
    const base = tick(setActivity(createInitialState(), 'work'), SECOND, ctx).state.money
    const boosted = tick({ ...setActivity(createInitialState(), 'work'), upgrades: ['second-monitor'] as const }, SECOND, ctx).state.money
    expect(boosted).toBeGreaterThan(base)
  })

  it('slow need decay', () => {
    const base = tick(createInitialState(), 10 * MINUTE, ctx).state.needs.energy
    const withCoffee = tick({ ...createInitialState(), upgrades: ['coffee-machine'] as const }, 10 * MINUTE, ctx).state.needs.energy
    expect(withCoffee).toBeGreaterThan(base)
  })
})
