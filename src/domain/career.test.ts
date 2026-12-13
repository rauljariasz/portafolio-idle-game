import { describe, expect, it } from 'vitest'
import { CAREER_LEVELS, careerLevel, careerProgress, incomeMultiplier } from './career'

describe('career', () => {
  it('starts as Junior and climbs with XP', () => {
    expect(CAREER_LEVELS[careerLevel(0)]?.title).toBe('Junior')
    expect(CAREER_LEVELS[careerLevel(600)]?.title).toBe('Mid')
    expect(CAREER_LEVELS[careerLevel(599.9)]?.title).toBe('Junior')
    expect(CAREER_LEVELS[careerLevel(1e9)]?.title).toBe('Principal')
  })

  it('reports progress toward the next level, and full at the top', () => {
    expect(careerProgress(300)).toEqual({ current: 300, needed: 600 })
    expect(careerProgress(1e9).current).toBe(careerProgress(1e9).needed)
  })

  it('pays more at higher levels', () => {
    expect(incomeMultiplier(0)).toBe(1)
    expect(incomeMultiplier(2000)).toBeGreaterThan(incomeMultiplier(600))
  })
})
