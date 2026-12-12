import { describe, expect, it } from 'vitest'
import { BASE_SKILL_GROUPS } from './cv'
import { SKILL_POOL } from './skillPool'

describe('SKILL_POOL', () => {
  it('has a large pool with unique ids', () => {
    expect(SKILL_POOL.length).toBeGreaterThanOrEqual(100)
    expect(new Set(SKILL_POOL.map((s) => s.id)).size).toBe(SKILL_POOL.length)
  })

  it('never overlaps with the real CV skills', () => {
    const base = new Set(BASE_SKILL_GROUPS.flatMap((g) => g.skills).map((s) => s.toLowerCase()))
    expect(SKILL_POOL.filter((s) => base.has(s.name.toLowerCase()))).toEqual([])
  })

  it('covers every category and rarity', () => {
    expect(new Set(SKILL_POOL.map((s) => s.category)).size).toBe(5)
    expect(new Set(SKILL_POOL.map((s) => s.rarity)).size).toBe(4)
  })
})
