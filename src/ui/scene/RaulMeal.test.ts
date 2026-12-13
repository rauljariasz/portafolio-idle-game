import { describe, expect, it } from 'vitest'
import { plateFill } from './RaulMeal'

describe("Raul's plate", () => {
  it('starts full and empties as the hunger bar refills', () => {
    expect(plateFill(40, 40)).toBe(1)
    expect(plateFill(40, 70)).toBeCloseTo(0.5)
    expect(plateFill(40, 100)).toBe(0)
  })

  it('stays within 0..1 and handles a meal started with a full bar', () => {
    expect(plateFill(40, 30)).toBe(1)
    expect(plateFill(100, 100)).toBe(0)
  })
})
