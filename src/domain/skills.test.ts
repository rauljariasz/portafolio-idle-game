import { describe, expect, it } from 'vitest'
import { MAX_SKILL_LEVEL, rollSkill, rollStudyOutcome } from './skills'
import type { Skill } from './types'

const pool: Skill[] = [
  { id: 'a', name: 'A', category: 'programming', rarity: 'common' },
  { id: 'b', name: 'B', category: 'ai-tools', rarity: 'legendary' },
  { id: 'c', name: 'C', category: 'ai-engineering', rarity: 'rare' },
]

describe('rollSkill', () => {
  it('never returns a skill that is already owned', () => {
    for (let i = 0; i < 50; i++) {
      const skill = rollSkill(pool, ['a', 'c'], () => i / 50)
      expect(skill?.id).toBe('b')
    }
  })

  it('returns null when every skill is owned', () => {
    expect(rollSkill(pool, ['a', 'b', 'c'], () => 0.5)).toBeNull()
  })

  it('weights the roll by rarity (common far more likely than legendary)', () => {
    // weights: a=60 (common), b=3 (legendary), c=25 (rare) -> total 88
    expect(rollSkill(pool, [], () => 0)?.id).toBe('a')
    expect(rollSkill(pool, [], () => 59.9 / 88)?.id).toBe('a')
    expect(rollSkill(pool, [], () => 61 / 88)?.id).toBe('b')
    expect(rollSkill(pool, [], () => 0.9999)?.id).toBe('c')
  })
})

describe('rollStudyOutcome', () => {
  const seq = (...values: number[]) => () => values.shift() ?? 0

  it('learns a new skill when nothing is owned (no new-vs-level roll needed)', () => {
    expect(rollStudyOutcome(pool, {}, seq(0))).toEqual({ kind: 'new', skill: pool[0] })
  })

  it('levels up an owned skill when the roll says so', () => {
    // first roll >= NEW_SKILL_CHANCE -> level up; second roll picks the only upgradable skill
    expect(rollStudyOutcome(pool, { a: 2 }, seq(0.99, 0))).toEqual({ kind: 'level-up', skillId: 'a', level: 3 })
  })

  it('never levels a skill past the max', () => {
    const outcome = rollStudyOutcome(pool, { a: MAX_SKILL_LEVEL, b: MAX_SKILL_LEVEL, c: 1 }, seq(0.99, 0))
    expect(outcome).toEqual({ kind: 'level-up', skillId: 'c', level: 2 })
  })

  it('returns null only when every skill is owned at max level', () => {
    expect(rollStudyOutcome(pool, { a: MAX_SKILL_LEVEL, b: MAX_SKILL_LEVEL, c: MAX_SKILL_LEVEL }, seq(0.5))).toBeNull()
  })
})
