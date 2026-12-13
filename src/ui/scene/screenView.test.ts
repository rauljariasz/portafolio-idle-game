import { describe, expect, it } from 'vitest'
import { INTERACTABLES } from '../../world/layout'
import { isSeatedAtDesk, MONITOR_SCREEN, SCREEN_CAMERA } from './screenView'

describe('screen view', () => {
  const seat = INTERACTABLES.find((i) => i.activity === 'work')?.pose.position ?? [0, 0, 0]

  it('waits until Raul sits at the desk', () => {
    expect(isSeatedAtDesk({ x: seat[0], z: seat[2] })).toBe(true)
    expect(isSeatedAtDesk({ x: seat[0], z: seat[2] + 0.5 })).toBe(false)
  })

  it('puts the camera between Raul and the monitor, facing the screen', () => {
    expect(SCREEN_CAMERA.x).toBe(MONITOR_SCREEN.x)
    expect(SCREEN_CAMERA.z).toBeGreaterThan(MONITOR_SCREEN.z)
    expect(SCREEN_CAMERA.z).toBeLessThan(seat[2])
  })
})
