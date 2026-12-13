import { describe, expect, it } from 'vitest'
import { BUSHES, COLLIDERS, HOUSE_INTERIOR, INTERACTABLES, PLAYER_RADIUS, SPAWN, WORLD_BOUNDS, findNearbyInteractable, isInside } from './layout'
import { collides } from './movement'

describe('world layout', () => {
  it('has one interactable per activity', () => {
    expect(INTERACTABLES.map((i) => i.activity).sort()).toEqual(['eat', 'family', 'sleep', 'study', 'work'])
  })

  it('keeps spawn and every interaction point reachable (not inside a collider)', () => {
    for (const point of [SPAWN, ...INTERACTABLES.map((i) => i.standPoint)]) {
      expect(collides(point, COLLIDERS, PLAYER_RADIUS), JSON.stringify(point)).toBe(false)
    }
  })

  it('keeps every interaction point inside the world bounds', () => {
    for (const { standPoint } of INTERACTABLES) {
      expect(isInside(standPoint, WORLD_BOUNDS)).toBe(true)
    }
  })

  it('spawns Raul outside the house', () => {
    expect(isInside(SPAWN, HOUSE_INTERIOR)).toBe(false)
  })
})

describe('findNearbyInteractable', () => {
  const work = INTERACTABLES.find((i) => i.activity === 'work')!

  it('returns the interactable when standing at its point', () => {
    expect(findNearbyInteractable(work.standPoint)?.activity).toBe('work')
  })

  it('returns null when far from everything', () => {
    expect(findNearbyInteractable({ x: 15, z: 15 })).toBeNull()
  })
})

describe('bushes', () => {
  it('are placed deterministically and block movement like trees', () => {
    expect(BUSHES.length).toBeGreaterThan(0)
    for (const bush of BUSHES) {
      expect(collides(bush, COLLIDERS, PLAYER_RADIUS)).toBe(true)
    }
  })

  it('keep the path from the door to the street clear', () => {
    for (let z = HOUSE_INTERIOR.maxZ; z < 12; z += 0.5) {
      expect(collides({ x: 0, z }, COLLIDERS, PLAYER_RADIUS), `z=${z}`).toBe(false)
    }
  })
})
