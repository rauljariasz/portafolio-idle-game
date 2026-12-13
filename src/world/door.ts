import { DOORWAYS } from './layout'
import type { Vec2 } from './movement'

/** Hinged front door: swings away from whoever walks through it and closes by itself on a spring. */
export interface DoorState {
  /** Radians. Positive swings into the house, negative out to the porch. */
  angle: number
  velocity: number
}

export const CLOSED_DOOR: DoorState = { angle: 0, velocity: 0 }
export const DOOR_OPEN_ANGLE = Math.PI / 2 - 0.15

const DOOR = DOORWAYS.outside
/** Someone this close to the opening pushes the door. */
const REACH_ACROSS = 1.1
const REACH_ALONG = 0.35
/** Spring and damping: an underdamped spring opens fast and bounces a little when it shuts. */
const STIFFNESS = 30
const DAMPING = 5.5
/** Past this angle the door is "open" and keeps its swing direction until it closes again. */
const OPEN_LATCH = 0.12

/**
 * Which way the door should be pushed: +1 into the house, -1 outwards, 0 to let it close.
 * While the door is already open, it keeps swinging the same way so it never sweeps through
 * someone who is halfway across.
 */
export function doorPush(people: readonly Vec2[], door: DoorState): -1 | 0 | 1 {
  let nearest: Vec2 | null = null
  let nearestDistance = Infinity
  for (const person of people) {
    // Distance across the door (along its normal) and along the wall line.
    const across = (person.x - DOOR.center.x) * DOOR.normal.x + (person.z - DOOR.center.z) * DOOR.normal.z
    const along = Math.abs((person.x - DOOR.center.x) * DOOR.normal.z - (person.z - DOOR.center.z) * DOOR.normal.x)
    if (Math.abs(across) > REACH_ACROSS || along > DOOR.width / 2 + REACH_ALONG) continue
    if (Math.abs(across) < nearestDistance) {
      nearestDistance = Math.abs(across)
      nearest = person
    }
  }
  if (!nearest) return 0
  if (Math.abs(door.angle) > OPEN_LATCH) return door.angle > 0 ? 1 : -1
  const across = (nearest.x - DOOR.center.x) * DOOR.normal.x + (nearest.z - DOOR.center.z) * DOOR.normal.z
  // `normal` points into the house: someone on the outside (negative `across`) pushes it inwards.
  return across < 0 ? 1 : -1
}

/** Advances the door spring by `dt` seconds toward open (push) or closed (no push). */
export function stepDoor(door: DoorState, push: -1 | 0 | 1, dt: number): DoorState {
  const target = push * DOOR_OPEN_ANGLE
  const acceleration = STIFFNESS * (target - door.angle) - DAMPING * door.velocity
  const velocity = door.velocity + acceleration * dt
  const angle = Math.max(-DOOR_OPEN_ANGLE, Math.min(DOOR_OPEN_ANGLE, door.angle + velocity * dt))
  // Hitting the stop absorbs the swing instead of bouncing off it.
  const stopped = Math.abs(angle) >= DOOR_OPEN_ANGLE && Math.sign(velocity) === Math.sign(angle)
  if (push === 0 && Math.abs(angle) < 1e-4 && Math.abs(velocity) < 1e-3) return CLOSED_DOOR
  return { angle, velocity: stopped ? 0 : velocity }
}
