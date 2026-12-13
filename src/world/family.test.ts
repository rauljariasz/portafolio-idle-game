import { describe, expect, it } from 'vitest'
import {
  DOOR_INSIDE,
  FAMILY_MEMBERS,
  FAMILY_RADIUS,
  FORMATION_GAP,
  HOME_SPOTS,
  SIDEWALK_Z,
  createFamily,
  nextWaypoint,
  routePoint,
  stepFamily,
  type FamilyContext,
  type MemberState,
} from './family'
import { COLLIDERS, HOUSE_INTERIOR, isInside } from './layout'
import { collides } from './movement'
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
    expect(routePoint(0)).toEqual(DOOR_INSIDE)
    expect(routePoint(9)).toEqual({ x: 0, z: SIDEWALK_Z })
    expect(routePoint(14)).toEqual({ x: 5, z: SIDEWALK_Z })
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
  it('leaves the house through the door', () => {
    expect(nextWaypoint({ x: -3, z: 0 }, { x: 0, z: 8 })).toEqual(DOOR_INSIDE)
  })

  it('comes back from the sidewalk through the path, not across the yard', () => {
    expect(nextWaypoint({ x: 9, z: SIDEWALK_Z }, { x: -3, z: 0 })).toEqual({ x: 0, z: SIDEWALK_Z })
  })

  it('goes straight when nothing is in the way', () => {
    expect(nextWaypoint({ x: -3, z: 0 }, { x: 2, z: 1 })).toEqual({ x: 2, z: 1 })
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
