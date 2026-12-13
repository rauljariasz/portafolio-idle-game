import type { ActivityId, UpgradeId } from '../domain/types'
import { box, type Box, type Vec2 } from './movement'
import { seededRandom } from './seededRandom'

/**
 * World layout shared by the scene (what is drawn) and the movement rules (what blocks).
 * Ground plane coordinates: x to the right, z toward the camera (south). The house door faces +z.
 */
export const PLAYER_RADIUS = 0.3
export const INTERACT_RADIUS = 1.2

export const WORLD_BOUNDS: Box = { minX: -20, maxX: 20, minZ: -14, maxZ: 16 }

export const HOUSE = { width: 10, depth: 8, wallHeight: 2.8, wallThickness: 0.3, doorWidth: 1.6 } as const
export const HOUSE_INTERIOR: Box = { minX: -HOUSE.width / 2, maxX: HOUSE.width / 2, minZ: -HOUSE.depth / 2, maxZ: HOUSE.depth / 2 }

export const SPAWN: Vec2 = { x: 0, z: 6 }

export type Posture = 'stand' | 'sit' | 'lie'

export interface Interactable {
  activity: Exclude<ActivityId, 'idle'>
  label: string
  /** Where the player must stand to interact, and where they return when the activity ends. */
  standPoint: Vec2
  /** Where Raul goes, and how he poses, while the activity runs. */
  pose: { position: [number, number, number]; yaw: number; posture: Posture }
}

export const FURNITURE = {
  desk: { x: -3.2, z: -3.1, width: 2, depth: 0.9 },
  bookshelf: { x: 0.5, z: -3.4, width: 1.8, depth: 0.6 },
  bed: { x: 3.6, z: -2.2, width: 1.6, depth: 2.6 },
  table: { x: -3.2, z: 2, width: 1.6, depth: 1.2 },
} as const

export const INTERACTABLES: Interactable[] = [
  {
    activity: 'work',
    label: 'Work at the PC',
    standPoint: { x: -3.2, z: -1.8 },
    pose: { position: [-3.2, 0, -2.25], yaw: Math.PI, posture: 'sit' },
  },
  {
    activity: 'study',
    label: 'Study',
    standPoint: { x: 0.5, z: -2.4 },
    pose: { position: [0.5, 0, -2.6], yaw: Math.PI, posture: 'stand' },
  },
  {
    activity: 'eat',
    label: 'Eat',
    standPoint: { x: -3.2, z: 0.7 },
    pose: { position: [-3.2, 0, 1.05], yaw: 0, posture: 'sit' },
  },
  {
    activity: 'sleep',
    label: 'Sleep',
    standPoint: { x: 2.2, z: -1.5 },
    pose: { position: [3.6, 0.75, -1.2], yaw: 0, posture: 'lie' },
  },
  {
    activity: 'family',
    label: 'Go for a walk with the family',
    standPoint: { x: 0, z: 3.1 },
    pose: { position: [0, 0, 8], yaw: 0, posture: 'stand' },
  },
]

export const TREES: Vec2[] = [
  { x: -9, z: -6 }, { x: -12, z: 3 }, { x: 8, z: -7 }, { x: 11, z: 2 }, { x: -7, z: 9 },
  { x: 9, z: 9 }, { x: -15, z: -10 }, { x: 15, z: -9 }, { x: -16, z: 8 }, { x: 16, z: 6 },
  { x: 0, z: -10 }, { x: -5, z: -11 }, { x: 5, z: -12 }, { x: -18, z: -2 }, { x: 18, z: -1 },
]

/** Bushes are scattered with a fixed seed: same layout on every load, and they block movement. */
export const BUSHES: Vec2[] = scatterBushes(14)

function scatterBushes(count: number): Vec2[] {
  const rng = seededRandom(11)
  const placed: Vec2[] = []
  const clear = (p: Vec2) =>
    !isInside(p, { minX: -HOUSE.width / 2 - 1.2, maxX: HOUSE.width / 2 + 1.2, minZ: -HOUSE.depth / 2 - 1.2, maxZ: HOUSE.depth / 2 + 1.2 }) &&
    !(Math.abs(p.x) < 2 && p.z > 0 && p.z < 12.5) && // path, mailbox and family-walk spot
    p.z < 11 && // keep off the sidewalk
    Math.hypot(p.x - SPAWN.x, p.z - SPAWN.z) > 2 &&
    [...TREES, ...placed].every((other) => Math.hypot(other.x - p.x, other.z - p.z) > 1.6)
  for (let attempt = 0; placed.length < count && attempt < 1000; attempt++) {
    const candidate = { x: (rng() - 0.5) * 36, z: -12 + rng() * 22 }
    if (clear(candidate)) placed.push(candidate)
  }
  return placed
}

const { width, depth, wallThickness: t, doorWidth } = HOUSE
const halfW = width / 2
const halfD = depth / 2
const sideOfDoor = (width - doorWidth) / 2

export const WALL_BOXES: Box[] = [
  { minX: -halfW, maxX: halfW, minZ: -halfD, maxZ: -halfD + t }, // back
  { minX: -halfW, maxX: -halfW + t, minZ: -halfD, maxZ: halfD }, // left
  { minX: halfW - t, maxX: halfW, minZ: -halfD, maxZ: halfD }, // right
  { minX: -halfW, maxX: -halfW + sideOfDoor, minZ: halfD - t, maxZ: halfD }, // front, left of door
  { minX: halfW - sideOfDoor, maxX: halfW, minZ: halfD - t, maxZ: halfD }, // front, right of door
]

export const COLLIDERS: Box[] = [
  ...WALL_BOXES,
  ...Object.values(FURNITURE).map((f) => box(f.x, f.z, f.width, f.depth)),
  ...TREES.map((tree) => box(tree.x, tree.z, 0.8, 0.8)),
  ...BUSHES.map((bush) => box(bush.x, bush.z, 0.8, 0.8)),
]

export function isInside(point: Vec2, area: Box): boolean {
  return point.x >= area.minX && point.x <= area.maxX && point.z >= area.minZ && point.z <= area.maxZ
}

/** The closest interactable within reach of `point`, or null. */
export function findNearbyInteractable(point: Vec2, radius = INTERACT_RADIUS): Interactable | null {
  let best: Interactable | null = null
  let bestDistance = radius
  for (const item of INTERACTABLES) {
    const distance = Math.hypot(item.standPoint.x - point.x, item.standPoint.z - point.z)
    if (distance <= bestDistance) {
      best = item
      bestDistance = distance
    }
  }
  return best
}

/** Where the family car parks once bought: on the street, right of the path. */
export const CAR_SPOT = { x: 4.5, z: 13.8, width: 3.2, depth: 1.6 } as const

/** Static colliders plus the ones that only exist with certain upgrades. */
export function collidersFor(upgrades: readonly UpgradeId[]): Box[] {
  if (!upgrades.includes('family-car')) return COLLIDERS
  return [...COLLIDERS, box(CAR_SPOT.x, CAR_SPOT.z, CAR_SPOT.width, CAR_SPOT.depth)]
}
