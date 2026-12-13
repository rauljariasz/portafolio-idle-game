import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { MathUtils, type Group } from 'three'
import type { ActivityId, UpgradeId } from '../../domain/types'
import { DINING_SPOTS, FAMILY_MEMBERS, HOME_SPOTS, createFamily, isEatingAt, stepFamily, type MemberState } from '../../world/family'
import { collidersFor, groundHeight } from '../../world/layout'
import { frameDelta } from './frame'
import { FAMILY_LOOKS } from './looks'
import { PersonModel, RESTING, type PersonAnimation } from './PersonModel'
import { Plate, platePosition, type PlateState } from './Plate'
import type { PlayerTracker } from './Player'
import type { Vec2 } from '../../world/movement'

const TURN_SHARPNESS = 10

interface FamilyProps {
  activity: ActivityId
  /** Plate fill of the current meal: the family eats at Raul's pace. */
  mealFill: number
  /** Shared with the front door so it opens for the family too. */
  positions: { current: readonly Vec2[] }
  upgrades: readonly UpgradeId[]
  tracker: PlayerTracker
  reducedMotion: boolean
}

/** Raul's family: wanders around the house, joins him at the table and on the family walk. */
export function Family({ activity, mealFill, positions, upgrades, tracker, reducedMotion }: FamilyProps) {
  const members = useRef<MemberState[]>(createFamily(Math.random))
  const colliders = useMemo(() => collidersFor(upgrades), [upgrades])

  // Registered before the members' own frame callbacks run, so they render this frame's state.
  useFrame((_, rawDelta) => {
    const delta = frameDelta(rawDelta)
    members.current = stepFamily(
      members.current,
      { walking: activity === 'family', leaderDistance: tracker.walkDistance, colliders, meal: activity === 'eat' },
      delta,
      Math.random,
    )
    positions.current = members.current.map((m) => m.position)
  }, -1)

  return (
    <>
      {FAMILY_MEMBERS.map(({ id }, index) => (
        <FamilyMember key={id} index={index} members={members} meal={activity === 'eat'} mealFill={mealFill} reducedMotion={reducedMotion} />
      ))}
    </>
  )
}

function FamilyMember({
  index,
  members,
  meal,
  mealFill,
  reducedMotion,
}: {
  index: number
  members: { current: MemberState[] }
  meal: boolean
  mealFill: number
  reducedMotion: boolean
}) {
  const root = useRef<Group>(null)
  const animation = useRef<PersonAnimation>(RESTING)
  const previous = useRef<{ x: number; z: number } | null>(null)
  const member = members.current[index]!
  const look = FAMILY_LOOKS[member.id]
  const plate = useRef<PlateState>({ visible: false, fill: 1 })
  const chair = HOME_SPOTS[DINING_SPOTS[index] ?? 0]!

  useFrame((_, rawDelta) => {
    const group = root.current
    const state = members.current[index]
    if (!group || !state) return
    const delta = frameDelta(rawDelta)
    const last = previous.current ?? state.position
    const moving = Math.hypot(state.position.x - last.x, state.position.z - last.z) > 0.002
    previous.current = { ...state.position }

    group.position.x = state.position.x
    group.position.z = state.position.z
    group.rotation.y = dampAngle(group.rotation.y, state.heading, TURN_SHARPNESS, delta)

    const action = state.mode === 'resting' ? HOME_SPOTS[state.spot]?.action : undefined
    // Seated poses are tuned to chair and sofa heights; everyone else stands on the floor or rug.
    const floor = action === 'sit' ? 0 : groundHeight(state.position)
    group.position.y = MathUtils.damp(group.position.y, floor, TURN_SHARPNESS, delta)
    const eating = isEatingAt(state, meal)
    plate.current = { visible: eating, fill: mealFill }
    animation.current = {
      posture: action === 'sit' ? 'sit' : 'stand',
      walking: moving,
      holdingBook: action === 'read',
      playing: action === 'play',
      eating,
    }
  })

  return (
    <>
      <group ref={root} position={[member.position.x, 0, member.position.z]}>
        <PersonModel look={look} animation={animation} reducedMotion={reducedMotion} phase={index * 1.7} />
      </group>
      <Plate position={platePosition(chair.point, chair.yaw)} state={plate} reducedMotion={reducedMotion} />
    </>
  )
}

/** Damps toward an angle along the shortest arc. */
function dampAngle(current: number, target: number, sharpness: number, delta: number): number {
  const diff = Math.atan2(Math.sin(target - current), Math.cos(target - current))
  return MathUtils.damp(current, current + diff, sharpness, delta)
}
