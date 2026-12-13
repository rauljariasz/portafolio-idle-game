import { describe, expect, it } from 'vitest'
import { CAREER_LEVELS } from './career'
import { createInitialState } from './game'
import { isUnlocked, newlyUnlocked, unlockProgress, type Unlockable } from './projects'

const project = (id: string, requirement: Unlockable['requirement']): Unlockable => ({ id, requirement })
const atXp = (xp: number) => ({ ...createInitialState(), xp })
const withSkills = (count: number) => {
  const ids = Array.from({ length: count }, (_, i) => `s${i}`)
  return { ...createInitialState(), earnedSkillIds: ids, skillLevels: Object.fromEntries(ids.map((id) => [id, 1])) }
}

describe('isUnlocked', () => {
  it('unlocks projects without requirement from the start', () => {
    expect(isUnlocked(project('p', { kind: 'start' }), createInitialState())).toBe(true)
  })

  it('unlocks career projects at the required level', () => {
    const p = project('p', { kind: 'career', level: 2 })
    expect(isUnlocked(p, atXp(CAREER_LEVELS[2]!.xp - 1))).toBe(false)
    expect(isUnlocked(p, atXp(CAREER_LEVELS[2]!.xp))).toBe(true)
  })

  it('unlocks skill projects once enough in-game skills are learned', () => {
    const p = project('p', { kind: 'skills', count: 3 })
    expect(isUnlocked(p, withSkills(2))).toBe(false)
    expect(isUnlocked(p, withSkills(3))).toBe(true)
  })
})

describe('unlockProgress', () => {
  it('reports current and needed values for the requirement', () => {
    expect(unlockProgress({ kind: 'skills', count: 5 }, withSkills(2))).toEqual({ current: 2, needed: 5 })
    expect(unlockProgress({ kind: 'career', level: 1 }, atXp(150))).toEqual({ current: 150, needed: CAREER_LEVELS[1]!.xp })
    expect(unlockProgress({ kind: 'start' }, createInitialState())).toEqual({ current: 1, needed: 1 })
  })

  it('caps progress at the requirement', () => {
    expect(unlockProgress({ kind: 'skills', count: 2 }, withSkills(7))).toEqual({ current: 2, needed: 2 })
  })
})

describe('newlyUnlocked', () => {
  it('lists projects that unlocked between two states, in list order', () => {
    const projects = [
      project('a', { kind: 'start' }),
      project('b', { kind: 'skills', count: 1 }),
      project('c', { kind: 'career', level: 1 }),
      project('d', { kind: 'career', level: 5 }),
    ]
    const after = { ...withSkills(1), xp: CAREER_LEVELS[1]!.xp }
    expect(newlyUnlocked(projects, createInitialState(), after)).toEqual(['b', 'c'])
    expect(newlyUnlocked(projects, after, after)).toEqual([])
  })
})
