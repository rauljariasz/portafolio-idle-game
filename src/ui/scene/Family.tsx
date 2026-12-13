import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { MathUtils, type Group } from 'three'
import type { ActivityId, UpgradeId } from '../../domain/types'
import { FAMILY_MEMBERS, HOME_SPOTS, createFamily, stepFamily, type MemberState } from '../../world/family'
import { collidersFor } from '../../world/layout'
import { frameDelta } from './frame'
import { FAMILY_LOOKS } from './looks'
import { PersonModel, RESTING, type PersonAnimation } from './PersonModel'
import type { PlayerTracker } from './Player'

const TURN_SHARPNESS = 10

interface FamilyProps {
  activity: ActivityId
  upgrades: readonly UpgradeId[]
  tracker: PlayerTracker
  reducedMotion: boolean
}

/** Raul's family: wanders around the house and joins him on the family walk. */
export function Family({ activity, upgrades, tracker, reducedMotion }: FamilyProps) {
  const members = useRef<MemberState[]>(createFamily(Math.random))
  const colliders = useMemo(() => collidersFor(upgrades), [upgrades])

  // Registered before the members' own frame callbacks run, so they render this frame's state.
  useFrame((_, rawDelta) => {
    const delta = frameDelta(rawDelta)
    members.current = stepFamily(
      members.current,
      { walking: activity === 'family', leaderDistance: tracker.walkDistance, colliders },
      delta,
      Math.random,
    )
  }, -1)

  return (
    <>
      {FAMILY_MEMBERS.map(({ id }, index) => (
        <FamilyMember key={id} index={index} members={members} reducedMotion={reducedMotion} />
      ))}
    </>
  )
}

function FamilyMember({
  index,
  members,
  reducedMotion,
}: {
  index: number
  members: { current: MemberState[] }
  reducedMotion: boolean
}) {
  const root = useRef<Group>(null)
  const animation = useRef<PersonAnimation>(RESTING)
  const previous = useRef<{ x: number; z: number } | null>(null)
  const member = members.current[index]!
  const look = FAMILY_LOOKS[member.id]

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
    animation.current = {
      posture: action === 'sit' ? 'sit' : 'stand',
      walking: moving,
      holdingBook: action === 'read',
      playing: action === 'play',
    }
  })

  return (
    <group ref={root} position={[member.position.x, 0, member.position.z]}>
      <PersonModel look={look} animation={animation} reducedMotion={reducedMotion} phase={index * 1.7} />
    </group>
  )
}

/** Damps toward an angle along the shortest arc. */
function dampAngle(current: number, target: number, sharpness: number, delta: number): number {
  const diff = Math.atan2(Math.sin(target - current), Math.cos(target - current))
  return MathUtils.damp(current, current + diff, sharpness, delta)
}
