import { describe, expect, it } from 'vitest'
import { createInitialState } from '../domain/game'
import { isUnlocked } from '../domain/projects'
import { PROJECTS } from './projects'

describe('real projects', () => {
  it('are the six projects from the CV with unique ids', () => {
    expect(PROJECTS).toHaveLength(6)
    expect(new Set(PROJECTS.map((p) => p.id)).size).toBe(6)
  })

  it('show only this portfolio on a fresh game', () => {
    expect(PROJECTS.filter((p) => isUnlocked(p, createInitialState())).map((p) => p.id)).toEqual(['idle-portfolio'])
  })

  it('never publish links or phone numbers', () => {
    const text = JSON.stringify(PROJECTS)
    expect(text).not.toMatch(/https?:\/\//)
    expect(text).not.toMatch(/\+?\d[\d\s-]{8,}\d/)
  })
})
