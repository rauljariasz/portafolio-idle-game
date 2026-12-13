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

export const HOUSE = {
  width: 16,
  depth: 11,
  wallHeight: 2.8,
  wallThickness: 0.3,
  doorWidth: 1.6,
  innerWallHeight: 1.4,
  innerWallThickness: 0.2,
  innerDoorWidth: 1.2,
} as const
export const HOUSE_INTERIOR: Box = { minX: -HOUSE.width / 2, maxX: HOUSE.width / 2, minZ: -HOUSE.depth / 2, maxZ: HOUSE.depth / 2 }

export const SPAWN: Vec2 = { x: 0, z: 7 }

export type RoomId = 'bedroom' | 'bath' | 'kids' | 'kitchen' | 'hall' | 'office'

/**
 * Floor plan. The hall runs down the middle from the front door to the bathroom; every other
 * room opens onto it, so walking between rooms always goes through the hall.
 */
export const ROOMS: Record<RoomId, Box> = {
  bedroom: { minX: -8, maxX: -2, minZ: -5.5, maxZ: -0.7 },
  bath: { minX: -2, maxX: 2, minZ: -5.5, maxZ: -2.5 },
  kids: { minX: 2, maxX: 8, minZ: -5.5, maxZ: -0.7 },
  kitchen: { minX: -8, maxX: -2, minZ: -0.7, maxZ: 5.5 },
  hall: { minX: -2, maxX: 2, minZ: -2.5, maxZ: 5.5 },
  office: { minX: 2, maxX: 8, minZ: -0.7, maxZ: 5.5 },
}

export interface Doorway {
  /** Center of the opening, on the wall line. */
  center: Vec2
  /** Unit vector pointing from the room into the hall. */
  normal: Vec2
  width: number
}

/** One doorway per room into the hall; `outside` is the front door. */
export const DOORWAYS: Record<Exclude<RoomId, 'hall'> | 'outside', Doorway> = {
  bedroom: { center: { x: -2, z: -1.6 }, normal: { x: 1, z: 0 }, width: HOUSE.innerDoorWidth },
  kitchen: { center: { x: -2, z: 2 }, normal: { x: 1, z: 0 }, width: HOUSE.innerDoorWidth },
  kids: { center: { x: 2, z: -1.6 }, normal: { x: -1, z: 0 }, width: HOUSE.innerDoorWidth },
  office: { center: { x: 2, z: 2 }, normal: { x: -1, z: 0 }, width: HOUSE.innerDoorWidth },
  bath: { center: { x: 0, z: -2.5 }, normal: { x: 0, z: 1 }, width: HOUSE.innerDoorWidth },
  outside: { center: { x: 0, z: HOUSE.depth / 2 }, normal: { x: 0, z: -1 }, width: HOUSE.doorWidth },
}

export function roomAt(point: Vec2): RoomId | 'outside' {
  for (const id of Object.keys(ROOMS) as RoomId[]) {
    if (isInside(point, ROOMS[id])) return id
  }
  return 'outside'
}

export type Posture = 'stand' | 'sit' | 'lie'

export interface Interactable {
  activity: Exclude<ActivityId, 'idle'>
  label: string
  /** Where the player must stand to interact, and where they return when the activity ends. */
  standPoint: Vec2
  /** Where Raul goes, and how he poses, while the activity runs. */
  pose: { position: [number, number, number]; yaw: number; posture: Posture }
}

/** Solid furniture (center + footprint). Decorative pieces that can be walked around freely are not listed. */
export const FURNITURE = {
  // Bedroom
  bed: { x: -5, z: -3.9, width: 2, depth: 2.4 },
  nightstandLeft: { x: -6.35, z: -4.85, width: 0.6, depth: 0.5 },
  nightstandRight: { x: -3.65, z: -4.85, width: 0.6, depth: 0.5 },
  wardrobe: { x: -7.35, z: -2, width: 0.6, depth: 1.6 },
  dresser: { x: -2.45, z: -4.3, width: 0.5, depth: 1 },
  // Bathroom
  bathtub: { x: -1.1, z: -4.6, width: 1.4, depth: 1 },
  sink: { x: 1.2, z: -4.95, width: 0.8, depth: 0.45 },
  toilet: { x: 1.5, z: -3.6, width: 0.5, depth: 0.6 },
  // Kids room
  bunkBed: { x: 2.95, z: -4.1, width: 1.1, depth: 2 },
  kidBed: { x: 7, z: -4.1, width: 1.1, depth: 2 },
  toyChest: { x: 4.9, z: -4.95, width: 1, depth: 0.5 },
  // Kitchen and dining
  counterBack: { x: -5.4, z: -0.2, width: 4.4, depth: 0.7 },
  counterSide: { x: -7.3, z: 1.5, width: 0.7, depth: 2.6 },
  fridge: { x: -2.75, z: -0.2, width: 0.8, depth: 0.7 },
  table: { x: -4.6, z: 3.3, width: 2, depth: 1.2 },
  // Hall
  tvStand: { x: 1.6, z: 0.4, width: 0.5, depth: 1.4 },
  // Office
  desk: { x: 5.6, z: -0.15, width: 2.4, depth: 0.8 },
  pcTower: { x: 7.3, z: -0.25, width: 0.5, depth: 0.6 },
  bookshelf: { x: 3, z: -0.35, width: 1.6, depth: 0.5 },
  sofaBack: { x: 5, z: 4.95, width: 2.6, depth: 0.4 },
  coffeeTable: { x: 5, z: 3.5, width: 1.1, depth: 0.6 },
  officePlant: { x: 7.3, z: 4.8, width: 0.5, depth: 0.5 },
} as const

export const INTERACTABLES: Interactable[] = [
  {
    activity: 'work',
    label: 'Work at the PC',
    standPoint: { x: 5.6, z: 1.5 },
    pose: { position: [5.6, 0, 0.7], yaw: Math.PI, posture: 'sit' },
  },
  {
    activity: 'study',
    label: 'Study',
    standPoint: { x: 3, z: 0.75 },
    pose: { position: [3, 0, 0.35], yaw: Math.PI, posture: 'stand' },
  },
  {
    activity: 'eat',
    label: 'Eat',
    standPoint: { x: -4.1, z: 1.6 },
    pose: { position: [-4.1, 0, 2.25], yaw: 0, posture: 'sit' },
  },
  {
    activity: 'sleep',
    label: 'Sleep',
    standPoint: { x: -5, z: -2.2 },
    pose: { position: [-5, 0.75, -2.85], yaw: 0, posture: 'lie' },
  },
  {
    activity: 'family',
    label: 'Go for a walk with the family',
    standPoint: { x: 0, z: 4.4 },
    pose: { position: [0, 0, 8], yaw: 0, posture: 'stand' },
  },
]

export const TREES: Vec2[] = [
  { x: -10, z: -7 }, { x: -12, z: 3 }, { x: 9, z: -8 }, { x: 11, z: 2 }, { x: -7, z: 9 },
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

/** Outer walls (full height). The front wall has the door gap. */
export const WALL_BOXES: Box[] = [
  { minX: -halfW, maxX: halfW, minZ: -halfD, maxZ: -halfD + t }, // back
  { minX: -halfW, maxX: -halfW + t, minZ: -halfD, maxZ: halfD }, // left
  { minX: halfW - t, maxX: halfW, minZ: -halfD, maxZ: halfD }, // right
  { minX: -halfW, maxX: -halfW + sideOfDoor, minZ: halfD - t, maxZ: halfD }, // front, left of door
  { minX: halfW - sideOfDoor, maxX: halfW, minZ: halfD - t, maxZ: halfD }, // front, right of door
]

/** Low interior walls, built as segments around the doorways. */
export const INNER_WALL_BOXES: Box[] = buildInnerWalls()

function buildInnerWalls(): Box[] {
  const half = HOUSE.innerWallThickness / 2
  const boxes: Box[] = []
  const doors = Object.values(DOORWAYS)
  /** Wall along z at x = `x` from z0 to z1, skipping doorways centered on it. */
  const alongZ = (x: number, z0: number, z1: number) => {
    const gaps = doors.filter((d) => d.center.x === x && d.normal.z === 0).map((d) => [d.center.z - d.width / 2, d.center.z + d.width / 2] as const)
    for (const [a, b] of split(z0, z1, gaps)) boxes.push({ minX: x - half, maxX: x + half, minZ: a, maxZ: b })
  }
  /** Wall along x at z = `z` from x0 to x1, skipping doorways centered on it. */
  const alongX = (z: number, x0: number, x1: number) => {
    const gaps = doors.filter((d) => d.center.z === z && d.normal.x === 0).map((d) => [d.center.x - d.width / 2, d.center.x + d.width / 2] as const)
    for (const [a, b] of split(x0, x1, gaps)) boxes.push({ minX: a, maxX: b, minZ: z - half, maxZ: z + half })
  }
  const innerBack = -halfD + t
  const innerFront = halfD - t
  alongZ(-2, innerBack, innerFront)
  alongZ(2, innerBack, innerFront)
  alongX(-2.5, -2 + half, 2 - half)
  alongX(-0.7, -halfW + t, -2 - half)
  alongX(-0.7, 2 + half, halfW - t)
  return boxes
}

function split(from: number, to: number, gaps: readonly (readonly [number, number])[]): [number, number][] {
  const segments: [number, number][] = []
  let cursor = from
  for (const [a, b] of [...gaps].sort((g, h) => g[0] - h[0])) {
    if (a > cursor) segments.push([cursor, a])
    cursor = Math.max(cursor, b)
  }
  if (cursor < to) segments.push([cursor, to])
  return segments
}

export const COLLIDERS: Box[] = [
  ...WALL_BOXES,
  ...INNER_WALL_BOXES,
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

/**
 * Where feet rest inside the house: the floor slab tops out at 0.1 m and rugs add a few
 * centimeters, so people stand just above both instead of sinking their shoes into them.
 */
export const HOUSE_FLOOR_TOP = 0.13

/** Height of the ground under `point`: the house floor indoors, the grass (y = 0) outside. */
export function groundHeight(point: Vec2): number {
  return isInside(point, HOUSE_INTERIOR) ? HOUSE_FLOOR_TOP : 0
}
