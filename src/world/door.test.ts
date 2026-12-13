import { describe, expect, it } from 'vitest'
import { CLOSED_DOOR, DOOR_OPEN_ANGLE, doorPush, stepDoor, type DoorState } from './door'
import { DOORWAYS } from './layout'

const door = DOORWAYS.outside
const outside = { x: 0, z: door.center.z + 0.8 }
const inside = { x: 0, z: door.center.z - 0.8 }
const far = { x: 0, z: door.center.z + 5 }

function run(state: DoorState, people: (t: number) => { x: number; z: number }[], seconds: number) {
  let current = state
  const angles: number[] = []
  for (let t = 0; t < seconds; t += 1 / 60) {
    current = stepDoor(current, doorPush(people(t), current), 1 / 60)
    angles.push(current.angle)
  }
  return { state: current, angles }
}

describe('front door', () => {
  it('stays shut with nobody around', () => {
    expect(doorPush([far], CLOSED_DOOR)).toBe(0)
    expect(run(CLOSED_DOOR, () => [far], 2).state).toEqual(CLOSED_DOOR)
  })

  it('swings into the house when pushed from outside', () => {
    expect(doorPush([outside], CLOSED_DOOR)).toBe(1)
    const { state } = run(CLOSED_DOOR, () => [outside], 2)
    expect(state.angle).toBeCloseTo(DOOR_OPEN_ANGLE, 1)
  })

  it('swings out when pushed from inside', () => {
    expect(doorPush([inside], CLOSED_DOOR)).toBe(-1)
    const { state } = run(CLOSED_DOOR, () => [inside], 2)
    expect(state.angle).toBeCloseTo(-DOOR_OPEN_ANGLE, 1)
  })

  it('keeps swinging the same way while someone walks through it', () => {
    const open = run(CLOSED_DOOR, () => [outside], 2).state
    // Raul is now past the door, inside the house: the door must not swing back through him.
    expect(doorPush([inside], open)).toBe(1)
    const { angles } = run(open, () => [inside], 1)
    expect(Math.min(...angles)).toBeGreaterThan(DOOR_OPEN_ANGLE * 0.9)
  })

  it('closes by itself with a small bounce, then settles', () => {
    const open = run(CLOSED_DOOR, () => [outside], 2).state
    const { state, angles } = run(open, () => [far], 4)
    expect(Math.min(...angles)).toBeLessThan(0)
    expect(Math.min(...angles)).toBeGreaterThan(-0.3)
    expect(Math.abs(state.angle)).toBeLessThan(0.01)
  })
})
