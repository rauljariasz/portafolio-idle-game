import { describe, expect, it } from 'vitest'
import { createInitialState } from './game'
import { UPGRADES, buyUpgrade, modifiers } from './upgrades'

const rich = { ...createInitialState(), money: 10_000 }

describe('modifiers', () => {
  it('are neutral with no upgrades', () => {
    expect(modifiers([])).toEqual({
      workIncome: 1,
      studySpeed: 1,
      decay: { hunger: 1, energy: 1, family: 1 },
      restore: { hunger: 1, energy: 1, family: 1 },
    })
  })

  it('stack multiplicatively', () => {
    const both = modifiers(['mechanical-keyboard', 'second-monitor'])
    const keyboard = modifiers(['mechanical-keyboard']).workIncome
    const monitor = modifiers(['second-monitor']).workIncome
    expect(both.workIncome).toBeCloseTo(keyboard * monitor)
  })
})

describe('buyUpgrade', () => {
  it('spends coins and owns the upgrade', () => {
    const cost = UPGRADES.find((u) => u.id === 'coffee-machine')!.cost
    const result = buyUpgrade(rich, 'coffee-machine')
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.state.money).toBe(10_000 - cost)
    expect(result.state.upgrades).toContain('coffee-machine')
  })

  it('refuses when coins are not enough', () => {
    expect(buyUpgrade(createInitialState(), 'coffee-machine')).toEqual({ ok: false, reason: 'insufficient-coins' })
  })

  it('refuses to buy the same upgrade twice', () => {
    const once = buyUpgrade(rich, 'family-car')
    if (!once.ok) throw new Error('first purchase failed')
    expect(buyUpgrade(once.state, 'family-car')).toEqual({ ok: false, reason: 'owned' })
  })
})
