import { describe, expect, it } from 'vitest'
import { BUSHES, CAR_SPOT, COLLIDERS, DOORWAYS, HOUSE_INTERIOR, INNER_WALL_BOXES, ROOMS, collidersFor, roomAt, INTERACTABLES, PLAYER_RADIUS, SPAWN, WORLD_BOUNDS, findNearbyInteractable, isInside, groundHeight, HOUSE_FLOOR_TOP } from './layout'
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

describe('collidersFor', () => {
  it('adds the parked car only when the family car is owned', () => {
    const carSpot = { x: CAR_SPOT.x, z: CAR_SPOT.z }
    expect(collides(carSpot, collidersFor([]), PLAYER_RADIUS)).toBe(false)
    expect(collides(carSpot, collidersFor(['family-car']), PLAYER_RADIUS)).toBe(true)
  })

  it('keeps every interaction point reachable with every upgrade owned', () => {
    const all = collidersFor(['mechanical-keyboard', 'ergonomic-chair', 'second-monitor', 'online-courses', 'coffee-machine', 'meal-prep', 'family-car'])
    for (const point of [SPAWN, ...INTERACTABLES.map((i) => i.standPoint)]) {
      expect(collides(point, all, PLAYER_RADIUS)).toBe(false)
    }
  })
})

describe('floor plan', () => {
  it('puts each activity in its room', () => {
    const roomOf = (activity: string) => roomAt(INTERACTABLES.find((i) => i.activity === activity)!.standPoint)
    expect(roomOf('work')).toBe('office')
    expect(roomOf('study')).toBe('office')
    expect(roomOf('eat')).toBe('kitchen')
    expect(roomOf('sleep')).toBe('bedroom')
    expect(roomOf('family')).toBe('hall')
  })

  it('leaves every doorway open and walls around it', () => {
    for (const door of Object.values(DOORWAYS)) {
      expect(collides(door.center, COLLIDERS, PLAYER_RADIUS), JSON.stringify(door.center)).toBe(false)
      const side = { x: door.center.x + door.normal.z * (door.width / 2 + 0.3), z: door.center.z + door.normal.x * (door.width / 2 + 0.3) }
      expect(collides(side, COLLIDERS, 0.05), `wall next to ${JSON.stringify(door.center)}`).toBe(true)
    }
  })

  it('separates rooms with interior walls', () => {
    expect(INNER_WALL_BOXES.length).toBeGreaterThan(5)
    const bedroomCenter = { x: (ROOMS.bedroom.minX + ROOMS.bedroom.maxX) / 2, z: -0.7 }
    expect(collides(bedroomCenter, INNER_WALL_BOXES, 0.05)).toBe(true)
  })
})

describe('ground height', () => {
  it('stands people on top of the house floor and its rugs, and on the grass outside', () => {
    expect(groundHeight({ x: 0, z: 2.3 })).toBe(HOUSE_FLOOR_TOP)
    expect(groundHeight({ x: -5, z: -2.2 })).toBe(HOUSE_FLOOR_TOP)
    expect(groundHeight({ x: 0, z: 7 })).toBe(0)
    expect(groundHeight({ x: 12, z: 0 })).toBe(0)
  })
})
