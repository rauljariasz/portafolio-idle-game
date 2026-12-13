/**
 * Raul's family as pure, testable behavior: where they hang out at home, how they wander,
 * and how they follow him in single file during the family walk. Rendering lives in ui/scene.
 */
import { HOUSE_INTERIOR, WORLD_BOUNDS, isInside } from './layout'
import { moveWithCollisions, type Box, type Vec2 } from './movement'

export type FamilyMemberId = 'partner' | 'older-son' | 'middle-son' | 'daughter'

/** No names on purpose: this is a public portfolio. Ages from the reference photo. */
export const FAMILY_MEMBERS: readonly { id: FamilyMemberId; age: number }[] = [
  { id: 'partner', age: 30 },
  { id: 'older-son', age: 10 },
  { id: 'middle-son', age: 8 },
  { id: 'daughter', age: 6 },
]

export const FAMILY_RADIUS = 0.25
export const FORMATION_GAP = 1.1

export type HomeAction = 'stand' | 'sit' | 'play' | 'read'

export interface HomeSpot {
  point: Vec2
  yaw: number
  action: HomeAction
}

/** Places where family members hang out. Kept away from Raul's own activity spots. */
export const HOME_SPOTS: HomeSpot[] = [
  { point: { x: -3.2, z: 3.05 }, yaw: Math.PI, action: 'sit' }, // far side of the kitchen table
  { point: { x: -1.9, z: 2 }, yaw: -Math.PI / 2, action: 'stand' }, // chatting by the table
  { point: { x: 1, z: 0.8 }, yaw: 0.6, action: 'play' }, // rug
  { point: { x: -0.4, z: 1.3 }, yaw: -2.4, action: 'play' }, // rug
  { point: { x: 1.8, z: -2.5 }, yaw: Math.PI, action: 'read' }, // bookshelf corner
  { point: { x: -4.2, z: -0.5 }, yaw: -Math.PI / 2, action: 'stand' }, // looking out the left window
  { point: { x: 4.2, z: 0.4 }, yaw: Math.PI / 2, action: 'stand' }, // looking out the right window
  { point: { x: 3.4, z: 2.7 }, yaw: -0.8, action: 'play' }, // toy corner
]

export const DOOR_INSIDE: Vec2 = { x: 0, z: 3.1 }
export const DOOR_OUTSIDE: Vec2 = { x: 0, z: 5 }
export const SIDEWALK_Z = 12.1
const SIDEWALK_ENTRY: Vec2 = { x: 0, z: SIDEWALK_Z }
const SIDEWALK_HALF_LENGTH = 16
const PATH_LENGTH = SIDEWALK_Z - DOOR_INSIDE.z
const LOOP_LENGTH = SIDEWALK_HALF_LENGTH * 4

/**
 * Point at `distance` along the walk: down the garden path, then back and forth along the
 * sidewalk (0 -> east end -> west end -> 0, repeating). Continuous, so followers can trail it.
 */
export function routePoint(distance: number): Vec2 {
  const d = Math.max(0, distance)
  if (d <= PATH_LENGTH) return { x: 0, z: DOOR_INSIDE.z + d }
  const u = (d - PATH_LENGTH) % LOOP_LENGTH
  const h = SIDEWALK_HALF_LENGTH
  const x = u < h ? u : u < 3 * h ? 2 * h - u : u - 4 * h
  return { x, z: SIDEWALK_Z }
}

const onSidewalk = (p: Vec2) => p.z > SIDEWALK_Z - 0.6
const inDoorColumn = (p: Vec2) => Math.abs(p.x) < 0.5

/**
 * Where to head next to reach `target` using only the door, the garden path and the sidewalk.
 * Monotonic by construction so a walker never oscillates between two waypoints.
 */
export function nextWaypoint(from: Vec2, target: Vec2): Vec2 {
  const fromInside = isInside(from, HOUSE_INTERIOR)
  const targetInside = isInside(target, HOUSE_INTERIOR)
  if (fromInside && !targetInside) {
    return inDoorColumn(from) && from.z > DOOR_INSIDE.z - 0.3 ? DOOR_OUTSIDE : DOOR_INSIDE
  }
  if (!fromInside && targetInside) {
    if (onSidewalk(from) && Math.abs(from.x) > 0.3) return SIDEWALK_ENTRY
    return inDoorColumn(from) && from.z < DOOR_OUTSIDE.z + 0.3 ? DOOR_INSIDE : DOOR_OUTSIDE
  }
  if (!fromInside && onSidewalk(from) !== onSidewalk(target)) {
    if (onSidewalk(from) && Math.abs(from.x) > 0.3) return SIDEWALK_ENTRY
    if (!onSidewalk(from) && Math.abs(target.x) > 0.3 && from.z < SIDEWALK_Z - 0.3) return SIDEWALK_ENTRY
  }
  return target
}

export type MemberMode = 'resting' | 'walking' | 'following'

export interface MemberState {
  id: FamilyMemberId
  position: Vec2
  heading: number
  mode: MemberMode
  /** Index into HOME_SPOTS this member claimed, or -1 while out on the walk. */
  spot: number
  restLeft: number
  stuckFor: number
}

export interface FamilyContext {
  walking: boolean
  /** How far Raul has walked along the route. */
  leaderDistance: number
  colliders: readonly Box[]
}

const HOME_SPEED = 1.6
const CATCH_UP_SPEED = 5
const STUCK_LIMIT = 1.5

export function createFamily(rng: () => number): MemberState[] {
  const claimed: number[] = []
  return FAMILY_MEMBERS.map(({ id }) => {
    const spot = pickFreeSpot(claimed, rng)
    claimed.push(spot)
    const home = HOME_SPOTS[spot]!
    return { id, position: { ...home.point }, heading: home.yaw, mode: 'resting', spot, restLeft: rng() * 6, stuckFor: 0 }
  })
}

/** Advances every member by `dt` seconds. Pure: returns new states. */
export function stepFamily(members: readonly MemberState[], context: FamilyContext, dt: number, rng: () => number): MemberState[] {
  const next: MemberState[] = []
  members.forEach((member, index) => {
    const claimed = [...next, ...members.slice(index + 1)].map((m) => m.spot)
    next.push(stepMember(member, index, claimed, context, dt, rng))
  })
  return next
}

function stepMember(
  member: MemberState,
  index: number,
  claimed: readonly number[],
  context: FamilyContext,
  dt: number,
  rng: () => number,
): MemberState {
  if (context.walking) {
    const slot = routePoint(context.leaderDistance - FORMATION_GAP * (index + 1))
    const distance = Math.hypot(slot.x - member.position.x, slot.z - member.position.z)
    const speed = Math.min(CATCH_UP_SPEED, 3 + distance * 3)
    return { ...walkToward(member, slot, speed, context.colliders, dt), mode: 'following', spot: -1, stuckFor: 0 }
  }

  if (member.mode === 'following') return goToNewSpot(member, claimed, rng)

  if (member.mode === 'resting') {
    const restLeft = member.restLeft - dt
    return restLeft > 0 ? { ...member, restLeft } : goToNewSpot(member, claimed, rng)
  }

  const spot = HOME_SPOTS[member.spot]!
  const target = spot.point
  if (Math.hypot(target.x - member.position.x, target.z - member.position.z) < 0.08) {
    return { ...member, position: { ...target }, heading: spot.yaw, mode: 'resting', restLeft: 4 + rng() * 8, stuckFor: 0 }
  }
  const speed = isInside(member.position, HOUSE_INTERIOR) ? HOME_SPEED : CATCH_UP_SPEED * 0.6
  const moved = walkToward(member, target, speed, context.colliders, dt)
  const progress = Math.hypot(moved.position.x - member.position.x, moved.position.z - member.position.z)
  const stuckFor = progress < speed * dt * 0.3 ? member.stuckFor + dt : 0
  return stuckFor > STUCK_LIMIT ? goToNewSpot(moved, claimed, rng) : { ...moved, stuckFor }
}

function walkToward(member: MemberState, target: Vec2, speed: number, colliders: readonly Box[], dt: number): MemberState {
  const waypoint = nextWaypoint(member.position, target)
  const dx = waypoint.x - member.position.x
  const dz = waypoint.z - member.position.z
  const distance = Math.hypot(dx, dz)
  if (distance < 1e-6 || speed === 0) return member
  const step = Math.min(distance, speed * dt)
  const position = moveWithCollisions(
    member.position,
    { x: (dx / distance) * step, z: (dz / distance) * step },
    colliders,
    WORLD_BOUNDS,
    FAMILY_RADIUS,
  )
  return { ...member, position, heading: Math.atan2(dx, dz) }
}

function goToNewSpot(member: MemberState, claimed: readonly number[], rng: () => number): MemberState {
  const spot = pickFreeSpot([...claimed, member.spot], rng)
  return { ...member, mode: 'walking', spot, restLeft: 0, stuckFor: 0 }
}

function pickFreeSpot(claimed: readonly number[], rng: () => number): number {
  const free = HOME_SPOTS.map((_, i) => i).filter((i) => !claimed.includes(i))
  return free[Math.floor(rng() * free.length)] ?? 0
}
