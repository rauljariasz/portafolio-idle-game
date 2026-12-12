import { describe, expect, it } from 'vitest'
import { collides, moveWithCollisions, type Box } from './movement'

const wall: Box = { minX: 1, maxX: 2, minZ: -5, maxZ: 5 }
const bounds: Box = { minX: -10, maxX: 10, minZ: -10, maxZ: 10 }
const RADIUS = 0.3

describe('moveWithCollisions', () => {
  it('moves freely when nothing is in the way', () => {
    expect(moveWithCollisions({ x: 0, z: 0 }, { x: 0, z: -1 }, [], bounds, RADIUS)).toEqual({ x: 0, z: -1 })
  })

  it('stops before a wall', () => {
    const next = moveWithCollisions({ x: 0.5, z: 0 }, { x: 0.5, z: 0 }, [wall], bounds, RADIUS)
    expect(next.x).toBe(0.5)
  })

  it('slides along a wall when moving diagonally into it', () => {
    const next = moveWithCollisions({ x: 0.5, z: 0 }, { x: 0.5, z: 0.5 }, [wall], bounds, RADIUS)
    expect(next).toEqual({ x: 0.5, z: 0.5 })
  })

  it('clamps to the world bounds', () => {
    const next = moveWithCollisions({ x: 9.5, z: 0 }, { x: 5, z: 0 }, [], bounds, RADIUS)
    expect(next.x).toBeCloseTo(10 - RADIUS)
  })
})

describe('collides', () => {
  it('detects a circle overlapping a box edge', () => {
    expect(collides({ x: 0.8, z: 0 }, [wall], RADIUS)).toBe(true)
    expect(collides({ x: 0.6, z: 0 }, [wall], RADIUS)).toBe(false)
  })
})
