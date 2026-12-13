/**
 * Raul's family as pure, testable behavior: where they hang out at home, how they wander,
 * and how they follow him in single file during the family walk. Rendering lives in ui/scene.
 */
import { DOORWAYS, HOUSE_INTERIOR, WORLD_BOUNDS, isInside, roomAt, type Doorway } from './layout'
import { moveWithCollisions, type Box, type Vec2 } from './movement'
import { clearPath, detour } from './navigation'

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
  /** Who uses the spot. Kids play in their room, adults cook and read. */
  for: 'anyone' | 'kids' | 'adults'
}

const isKid = (id: FamilyMemberId) => (FAMILY_MEMBERS.find((m) => m.id === id)?.age ?? 0) < 18

/** Places where family members hang out, room by room. Kept away from Raul's own activity spots. */
export const HOME_SPOTS: HomeSpot[] = [
  // Kitchen and dining: the table has five chairs, Raul eats on the near side.
  { point: { x: -5.1, z: 2.25 }, yaw: 0, action: 'sit', for: 'anyone' },
  { point: { x: -5.1, z: 4.35 }, yaw: Math.PI, action: 'sit', for: 'anyone' },
  { point: { x: -4.1, z: 4.35 }, yaw: Math.PI, action: 'sit', for: 'anyone' },
  { point: { x: -6.05, z: 3.3 }, yaw: Math.PI / 2, action: 'sit', for: 'anyone' },
  { point: { x: -5.4, z: 0.75 }, yaw: Math.PI, action: 'stand', for: 'adults' }, // cooking
  // Living: sofa and TV.
  { point: { x: 4.4, z: 4.5 }, yaw: Math.PI, action: 'sit', for: 'anyone' },
  { point: { x: 5.6, z: 4.5 }, yaw: Math.PI, action: 'sit', for: 'anyone' },
  { point: { x: -0.6, z: 0.4 }, yaw: Math.PI / 2, action: 'stand', for: 'anyone' }, // watching TV
  // Kids room.
  { point: { x: 4.4, z: -2.4 }, yaw: 0.6, action: 'play', for: 'kids' },
  { point: { x: 5.6, z: -2 }, yaw: -2.4, action: 'play', for: 'kids' },
  { point: { x: 4.9, z: -4.3 }, yaw: Math.PI, action: 'play', for: 'kids' }, // toy chest
  { point: { x: 2.95, z: -2.7 }, yaw: 0, action: 'read', for: 'anyone' }, // by the bunk bed
  // Bedroom.
  { point: { x: -3.2, z: -4.3 }, yaw: Math.PI / 2, action: 'stand', for: 'adults' }, // dresser mirror
  { point: { x: -6.5, z: -1.3 }, yaw: -Math.PI / 2, action: 'stand', for: 'adults' }, // wardrobe
  { point: { x: -4, z: -1.8 }, yaw: Math.PI, action: 'read', for: 'adults' },
  // Bathroom.
  { point: { x: 0.6, z: -3.6 }, yaw: Math.PI, action: 'stand', for: 'anyone' },
]

/** Kitchen chairs (indexes into HOME_SPOTS), one per family member in FAMILY_MEMBERS order. */
export const DINING_SPOTS: readonly number[] = [0, 1, 2, 3]

/** True while a member sits at their own dining chair during a meal (shows the plate and fork). */
export function isEatingAt(member: MemberState, meal: boolean): boolean {
  const index = FAMILY_MEMBERS.findIndex((m) => m.id === member.id)
  return meal && member.mode === 'resting' && member.spot === DINING_SPOTS[index]
}

/** Where the family walk starts: in the hall, just inside the front door. */
export const DOOR_INSIDE: Vec2 = { x: 0, z: 4.4 }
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

/** How far from the wall the approach points of a doorway are. */
const DOOR_APPROACH = 0.6
/** Within this box around a doorway a walker commits to crossing it. */
const CORRIDOR = { halfWidth: 0.45, depth: DOOR_APPROACH + 0.1 }

/** Approach point on the room side (`toHall` false) or the hall side (`toHall` true). */
function doorSide(door: Doorway, toHall: boolean): Vec2 {
  const sign = toHall ? 1 : -1
  return { x: door.center.x + door.normal.x * DOOR_APPROACH * sign, z: door.center.z + door.normal.z * DOOR_APPROACH * sign }
}

function inCorridor(p: Vec2, door: Doorway): boolean {
  const dx = p.x - door.center.x
  const dz = p.z - door.center.z
  const along = Math.abs(dx * door.normal.x + dz * door.normal.z)
  const lateral = Math.abs(dx * door.normal.z - dz * door.normal.x)
  return along < CORRIDOR.depth && lateral < CORRIDOR.halfWidth
}

/** Crosses `door`: head to the near approach point, and once lined up in the doorway, to the far one. */
function cross(from: Vec2, door: Doorway, toHall: boolean): Vec2 {
  return inCorridor(from, door) ? doorSide(door, toHall) : doorSide(door, !toHall)
}

/** Outdoors the family only uses the garden path and the sidewalk. */
function outdoorWaypoint(from: Vec2, target: Vec2): Vec2 {
  if (onSidewalk(from) !== onSidewalk(target)) {
    if (onSidewalk(from) && Math.abs(from.x) > 0.3) return SIDEWALK_ENTRY
    if (!onSidewalk(from) && Math.abs(target.x) > 0.3 && from.z < SIDEWALK_Z - 0.3) return SIDEWALK_ENTRY
  }
  return target
}

/**
 * Where to head next to reach `target`. Every room opens onto the hall, so the route is: leave the
 * current room through its doorway, cross the hall, enter the target room. Outdoors, only the garden
 * path and the sidewalk are used. Monotonic by construction, so walkers never oscillate.
 */
export function nextWaypoint(from: Vec2, target: Vec2): Vec2 {
  const waypoint = roomWaypoint(from, target)
  if (roomAt(from) === 'outside' || clearPath(from, waypoint, FAMILY_RADIUS)) return waypoint
  return detour(from, waypoint, FAMILY_RADIUS)
}

/** Room-level route: which doorway or point to head for, ignoring furniture. */
function roomWaypoint(from: Vec2, target: Vec2): Vec2 {
  const here = roomAt(from)
  const there = roomAt(target)
  if (here === there) return here === 'outside' ? outdoorWaypoint(from, target) : target
  if (here !== 'hall') {
    const door = DOORWAYS[here]
    if (here === 'outside' && !inCorridor(from, door)) return outdoorWaypoint(from, doorSide(door, false))
    return cross(from, door, true)
  }
  if (there === 'hall') return target // unreachable: handled by here === there
  return cross(from, DOORWAYS[there], false)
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
  /** Raul is eating: everyone at home joins him at the table and stays until he is done. */
  meal?: boolean
}

const HOME_SPEED = 1.6
const CATCH_UP_SPEED = 5
const STUCK_LIMIT = 1.5

export function createFamily(rng: () => number): MemberState[] {
  const claimed: number[] = []
  return FAMILY_MEMBERS.map(({ id }) => {
    const spot = pickFreeSpot(id, claimed, rng)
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

  if (context.meal) {
    // Chairs are fixed per member, so nobody competes for one.
    const chair = DINING_SPOTS[index]
    if (chair !== undefined && member.spot !== chair) return { ...member, mode: 'walking', spot: chair, restLeft: 0, stuckFor: 0 }
    if (member.mode === 'resting') return member
  }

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
  if (stuckFor > STUCK_LIMIT && !context.meal) return goToNewSpot(moved, claimed, rng)
  return { ...moved, stuckFor }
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
  const spot = pickFreeSpot(member.id, [...claimed, member.spot], rng)
  return { ...member, mode: 'walking', spot, restLeft: 0, stuckFor: 0 }
}

function pickFreeSpot(id: FamilyMemberId, claimed: readonly number[], rng: () => number): number {
  const kid = isKid(id)
  const suits = (spot: HomeSpot) => spot.for === 'anyone' || (spot.for === 'kids') === kid
  const free = HOME_SPOTS.map((_, i) => i).filter((i) => !claimed.includes(i) && suits(HOME_SPOTS[i]!))
  return free[Math.floor(rng() * free.length)] ?? 0
}
