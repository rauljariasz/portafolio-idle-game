import { describe, expect, it } from 'vitest'
import { rollSkill } from './skills'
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
