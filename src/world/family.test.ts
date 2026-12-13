import { describe, expect, it } from 'vitest'
import {
  DOOR_INSIDE,
  FAMILY_MEMBERS,
  FAMILY_RADIUS,
  FORMATION_GAP,
  HOME_SPOTS,
  SIDEWALK_Z,
  DINING_SPOTS,
  createFamily,
  isEatingAt,
  nextWaypoint,
  routePoint,
  stepFamily,
  type FamilyContext,
  type MemberState,
} from './family'
import { COLLIDERS, DOORWAYS, HOUSE_INTERIOR, WORLD_BOUNDS, isInside, roomAt } from './layout'
import { collides, moveWithCollisions } from './movement'
import { seededRandom } from './seededRandom'

const DT = 0.1
const home: FamilyContext = { walking: false, leaderDistance: 0, colliders: COLLIDERS }

function simulate(start: MemberState[], seconds: number, context: (t: number) => FamilyContext, seed = 3) {
  const rng = seededRandom(seed)
  let members = start
  const history: MemberState[][] = []
  for (let t = 0; t < seconds; t += DT) {
    members = stepFamily(members, context(t), DT, rng)
    history.push(members)
  }
  return { members, history }
}

describe('family members', () => {
  it('are the four people from the reference photo, youngest last', () => {
    expect(FAMILY_MEMBERS.map((m) => m.id)).toEqual(['partner', 'older-son', 'middle-son', 'daughter'])
    expect(FAMILY_MEMBERS.map((m) => m.age)).toEqual([30, 10, 8, 6])
  })
})

describe('home spots', () => {
  it('are inside the house and clear of walls and furniture', () => {
    for (const spot of HOME_SPOTS) {
      expect(isInside(spot.point, HOUSE_INTERIOR), JSON.stringify(spot)).toBe(true)
      expect(collides(spot.point, COLLIDERS, FAMILY_RADIUS), JSON.stringify(spot)).toBe(false)
    }
  })

  it('outnumber the family so everyone can move to a free one', () => {
    expect(HOME_SPOTS.length).toBeGreaterThan(FAMILY_MEMBERS.length)
  })
})

describe('createFamily', () => {
  it('puts each member resting on a different spot', () => {
    const family = createFamily(seededRandom(1))
    expect(family).toHaveLength(FAMILY_MEMBERS.length)
    expect(new Set(family.map((m) => m.spot)).size).toBe(family.length)
    for (const member of family) {
      expect(member.mode).toBe('resting')
      expect(member.position).toEqual(HOME_SPOTS[member.spot]?.point)
    }
  })
})

describe('life at home', () => {
  it('wanders between spots without leaving the house or crossing walls and furniture', () => {
    const start = createFamily(seededRandom(1))
    const { history } = simulate(start, 180, () => home)
    const visited = new Set<string>()
    for (const frame of history) {
      for (const member of frame) {
        expect(isInside(member.position, HOUSE_INTERIOR)).toBe(true)
        expect(collides(member.position, COLLIDERS, FAMILY_RADIUS)).toBe(false)
        if (member.mode === 'resting') visited.add(`${member.id}:${member.spot}`)
      }
    }
    expect(visited.size).toBeGreaterThan(FAMILY_MEMBERS.length * 2)
  })

  it('never lets two members claim the same spot', () => {
    const { history } = simulate(createFamily(seededRandom(2)), 120, () => home, 9)
    for (const frame of history) {
      const claimed = frame.map((m) => m.spot).filter((s) => s >= 0)
      expect(new Set(claimed).size).toBe(claimed.length)
    }
  })
})

describe('walk route', () => {
  it('starts at the door, goes down the path and then along the sidewalk', () => {
    const pathLength = SIDEWALK_Z - DOOR_INSIDE.z
    expect(routePoint(0)).toEqual(DOOR_INSIDE)
    expect(routePoint(pathLength)).toEqual({ x: 0, z: SIDEWALK_Z })
    expect(routePoint(pathLength + 5)).toEqual({ x: 5, z: SIDEWALK_Z })
  })

  it('is continuous and clear of obstacles', () => {
    let previous = routePoint(0)
    for (let d = 0; d < 200; d += 0.1) {
      const point = routePoint(d)
      expect(Math.hypot(point.x - previous.x, point.z - previous.z)).toBeLessThanOrEqual(0.1 + 1e-9)
      expect(collides(point, COLLIDERS, FAMILY_RADIUS), `d=${d}`).toBe(false)
      previous = point
    }
  })

  it('clamps negative distances to the start', () => {
    expect(routePoint(-5)).toEqual(DOOR_INSIDE)
  })
})

describe('nextWaypoint', () => {
  const kitchenDoor = DOORWAYS.kitchen

  it('leaves a room through its doorway', () => {
    const waypoint = nextWaypoint({ x: -3, z: 4.6 }, { x: 0, z: 8 })
    expect(roomAt(waypoint)).toBe('kitchen')
    expect(Math.hypot(waypoint.x - kitchenDoor.center.x, waypoint.z - kitchenDoor.center.z)).toBeLessThan(1)
  })

  it('crosses the doorway once lined up with it', () => {
    const lined = { x: kitchenDoor.center.x - 0.6, z: kitchenDoor.center.z }
    expect(roomAt(nextWaypoint(lined, { x: 5, z: 4 }))).toBe('hall')
  })

  it('comes back from the sidewalk through the path, not across the yard', () => {
    expect(nextWaypoint({ x: 9, z: SIDEWALK_Z }, { x: -3, z: 0 })).toEqual({ x: 0, z: SIDEWALK_Z })
  })

  it('walks around furniture instead of through it', () => {
    const across = nextWaypoint({ x: -5.1, z: 2.25 }, { x: -5.1, z: 4.35 })
    expect(across).not.toEqual({ x: -5.1, z: 4.35 })
    expect(collides(across, COLLIDERS, FAMILY_RADIUS)).toBe(false)
  })

  it('goes straight within the same room', () => {
    expect(nextWaypoint({ x: -6.5, z: 4.6 }, { x: -6.5, z: 1 })).toEqual({ x: -6.5, z: 1 })
  })

  it('reaches every home spot from every other one through the doorways', () => {
    for (const from of HOME_SPOTS) {
      for (const to of HOME_SPOTS) {
        if (from === to) continue
        let position = from.point
        for (let t = 0; t < 40 && Math.hypot(to.point.x - position.x, to.point.z - position.z) > 0.08; t += DT) {
          const waypoint = nextWaypoint(position, to.point)
          const dx = waypoint.x - position.x
          const dz = waypoint.z - position.z
          const distance = Math.hypot(dx, dz)
          if (distance < 1e-6) break
          const step = Math.min(distance, 1.6 * DT)
          position = moveWithCollisions(position, { x: (dx / distance) * step, z: (dz / distance) * step }, COLLIDERS, WORLD_BOUNDS, FAMILY_RADIUS)
        }
        expect(Math.hypot(to.point.x - position.x, to.point.z - position.z), `${JSON.stringify(from.point)} -> ${JSON.stringify(to.point)}`).toBeLessThan(0.08)
      }
    }
  })
})

describe('home spot assignment', () => {
  it('keeps kids-only spots for kids and adults-only spots for adults', () => {
    const { history } = simulate(createFamily(seededRandom(8)), 200, () => home, 12)
    for (const frame of history) {
      for (const member of frame) {
        const spot = HOME_SPOTS[member.spot]
        if (!spot) continue
        const kid = member.id !== 'partner'
        if (spot.for === 'kids') expect(kid, member.id).toBe(true)
        if (spot.for === 'adults') expect(kid, member.id).toBe(false)
      }
    }
  })
})

describe('family walk', () => {
  const walkFor = (seconds: number) => (t: number): FamilyContext => ({
    walking: t < seconds,
    leaderDistance: Math.max(0, t - 1) * 2.5,
    colliders: COLLIDERS,
  })

  it('follows the leader out of the house in single file', () => {
    const { members } = simulate(createFamily(seededRandom(4)), 20, walkFor(Infinity))
    const leader = routePoint(19 * 2.5)
    members.forEach((member, index) => {
      expect(member.mode).toBe('following')
      expect(isInside(member.position, HOUSE_INTERIOR)).toBe(false)
      const slot = routePoint(19 * 2.5 - FORMATION_GAP * (index + 1))
      expect(Math.hypot(member.position.x - slot.x, member.position.z - slot.z), member.id).toBeLessThan(0.6)
    })
    expect(Math.hypot(leader.x - members[0]!.position.x, leader.z - members[0]!.position.z)).toBeGreaterThan(0.5)
  })

  it('never walks through obstacles on the way out', () => {
    const { history } = simulate(createFamily(seededRandom(5)), 25, walkFor(Infinity))
    for (const frame of history) {
      for (const member of frame) expect(collides(member.position, COLLIDERS, FAMILY_RADIUS)).toBe(false)
    }
  })

  it('goes back home after the walk ends', () => {
    const { members } = simulate(createFamily(seededRandom(6)), 70, walkFor(25))
    for (const member of members) {
      expect(isInside(member.position, HOUSE_INTERIOR), member.id).toBe(true)
      expect(member.mode).not.toBe('following')
    }
  })
})

describe('family meal', () => {
  const meal: FamilyContext = { ...home, meal: true }

  it('has a dining chair for every member, all of them at the table', () => {
    expect(DINING_SPOTS).toHaveLength(FAMILY_MEMBERS.length)
    expect(new Set(DINING_SPOTS).size).toBe(DINING_SPOTS.length)
    for (const spot of DINING_SPOTS) {
      expect(HOME_SPOTS[spot]?.action).toBe('sit')
      expect(roomAt(HOME_SPOTS[spot]!.point)).toBe('kitchen')
    }
  })

  it('brings everyone at home to their own chair when Raul sits down to eat', () => {
    const { members } = simulate(createFamily(seededRandom(5)), 40, () => meal)
    members.forEach((member, index) => {
      const chair = HOME_SPOTS[DINING_SPOTS[index]!]!
      expect(member.spot).toBe(DINING_SPOTS[index])
      expect(member.mode).toBe('resting')
      expect(member.position).toEqual(chair.point)
      expect(member.heading).toBe(chair.yaw)
      expect(isEatingAt(member, true)).toBe(true)
    })
  })

  it('keeps them at the table for as long as the meal lasts', () => {
    const seated = simulate(createFamily(seededRandom(5)), 40, () => meal).members
    const { history } = simulate(seated, 60, () => meal)
    for (const members of history) members.forEach((m, i) => expect(m.spot).toBe(DINING_SPOTS[i]))
  })

  it('lets them go back to their own things after the meal', () => {
    const seated = simulate(createFamily(seededRandom(5)), 40, () => meal).members
    expect(seated.every((m) => isEatingAt(m, false))).toBe(false)
    const { members } = simulate(seated, 40, () => home)
    expect(members.some((m, i) => m.spot !== DINING_SPOTS[i])).toBe(true)
  })

  it('does not start a meal during the family walk', () => {
    const { members } = simulate(createFamily(seededRandom(5)), 5, () => ({ ...meal, walking: true, leaderDistance: 6 }))
    expect(members.every((m) => m.mode === 'following')).toBe(true)
  })
})

