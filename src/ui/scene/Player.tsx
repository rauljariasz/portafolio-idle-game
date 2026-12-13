import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { MathUtils, type Group } from 'three'
import type { ActivityId, UpgradeId } from '../../domain/types'
import {
  HOUSE_INTERIOR,
  INTERACTABLES,
  PLAYER_RADIUS,
  SPAWN,
  WORLD_BOUNDS,
  collidersFor,
  findNearbyInteractable,
  isInside,
  type Interactable,
  groundHeight,
} from '../../world/layout'
import { routePoint } from '../../world/family'
import { moveWithCollisions } from '../../world/movement'
import type { InputController } from '../input/inputController'
import { frameDelta } from './frame'
import { RAUL_LOOK } from './looks'
import { PersonModel, RESTING, type PersonAnimation } from './PersonModel'

const WALK_SPEED = 4
/** Pace of the family walk: slower than free movement so the kids keep up. */
const STROLL_SPEED = 2.2
const INPUT_DEADZONE = 0.2
const POSE_SHARPNESS = 8

/** Player position shared with the camera and the house cutaway. Mutated every frame. */
export interface PlayerTracker {
  x: number
  z: number
  inside: boolean
  /** Distance walked along the family-walk route while the family activity runs. */
  walkDistance: number
}

interface PlayerProps {
  activity: ActivityId
  upgrades: readonly UpgradeId[]
  input: InputController
  tracker: PlayerTracker
  reducedMotion: boolean
  onNearbyChange: (item: Interactable | null) => void
  onCancelActivity: () => void
}

const findInteractable = (activity: ActivityId) => INTERACTABLES.find((i) => i.activity === activity) ?? null

export function Player({ activity, upgrades, input, tracker, reducedMotion, onNearbyChange, onCancelActivity }: PlayerProps) {
  const root = useRef<Group>(null)
  const animation = useRef<PersonAnimation>(RESTING)
  const nearby = useRef<Interactable | null>(null)
  const previousActivity = useRef<ActivityId>(activity)
  const colliders = useMemo(() => collidersFor(upgrades), [upgrades])

  // Initial placement: at the activity pose if one is running (e.g. after reload), else at spawn.
  useEffect(() => {
    const group = root.current
    if (!group) return
    const running = findInteractable(activity)
    if (activity === 'family') {
      const start = routePoint(0)
      group.position.set(start.x, 0, start.z)
    } else if (running) {
      const [x, y, z] = running.pose.position
      group.position.set(x, y, z)
    } else {
      group.position.set(SPAWN.x, 0, SPAWN.z)
    }
    // Only on mount: later changes are handled by the walking logic.
  }, [])

  // When an activity ends (finished or cancelled), step back to its interaction point.
  // The family walk ends wherever Raul is: he is already outside and free to roam.
  useEffect(() => {
    const ended = findInteractable(previousActivity.current)
    previousActivity.current = activity
    if (activity === 'family') tracker.walkDistance = 0
    const group = root.current
    if (activity === 'idle' && ended && ended.activity !== 'family' && group) {
      group.position.set(ended.standPoint.x, 0, ended.standPoint.z)
      group.rotation.x = 0
    }
  }, [activity, tracker])

  useFrame((_, rawDelta) => {
    const group = root.current
    if (!group) return
    const delta = frameDelta(rawDelta)
    const move = input.read()
    const moving = Math.hypot(move.x, move.z) > INPUT_DEADZONE
    const running = findInteractable(activity)

    if (running) {
      if (moving) {
        onCancelActivity()
        return
      }
      if (activity === 'family') {
        strollAlongRoute(group, tracker, delta)
        animation.current = { ...RESTING, walking: true }
      } else {
      const [tx, ty, tz] = running.pose.position
      const dx = tx - group.position.x
      const dz = tz - group.position.z
      const distance = Math.hypot(dx, dz)
      const arrived = distance < 0.05
      if (!arrived) {
        const step = Math.min(distance, WALK_SPEED * delta)
        group.position.x += (dx / distance) * step
        group.position.z += (dz / distance) * step
        group.rotation.y = Math.atan2(dx, dz)
      } else {
        group.position.x = tx
        group.position.z = tz
        group.rotation.y = running.pose.yaw
      }
      group.position.y = MathUtils.damp(group.position.y, arrived && running.pose.posture !== 'stand' ? ty : groundHeight(group.position), POSE_SHARPNESS, delta)
      const lying = arrived && running.pose.posture === 'lie'
      group.rotation.x = MathUtils.damp(group.rotation.x, lying ? -Math.PI / 2 : 0, POSE_SHARPNESS, delta)
      animation.current = {
        posture: arrived ? running.pose.posture : 'stand',
        walking: !arrived,
        holdingBook: arrived && activity === 'study',
        playing: false,
        eating: arrived && activity === 'eat',
      }
      }
    } else {
      if (moving) {
        const next = moveWithCollisions(
          { x: group.position.x, z: group.position.z },
          { x: move.x * WALK_SPEED * delta, z: move.z * WALK_SPEED * delta },
          colliders,
          WORLD_BOUNDS,
          PLAYER_RADIUS,
        )
        group.position.x = next.x
        group.position.z = next.z
        group.rotation.y = Math.atan2(move.x, move.z)
      }
      group.position.y = MathUtils.damp(group.position.y, groundHeight(group.position), POSE_SHARPNESS, delta)
      group.rotation.x = MathUtils.damp(group.rotation.x, 0, POSE_SHARPNESS, delta)
      animation.current = { ...RESTING, walking: moving }
    }

    tracker.x = group.position.x
    tracker.z = group.position.z
    tracker.inside = isInside(tracker, HOUSE_INTERIOR)

    const found = running ? null : findNearbyInteractable(tracker)
    if (found !== nearby.current) {
      nearby.current = found
      onNearbyChange(found)
    }
  })

  return (
    <group ref={root}>
      <PersonModel look={RAUL_LOOK} animation={animation} reducedMotion={reducedMotion} />
    </group>
  )
}

/** Leads the family walk: reach the start of the route, then advance along it at strolling pace. */
function strollAlongRoute(group: Group, tracker: PlayerTracker, delta: number) {
  const target = routePoint(tracker.walkDistance)
  const dx = target.x - group.position.x
  const dz = target.z - group.position.z
  const distance = Math.hypot(dx, dz)
  if (distance > 0.1) {
    const step = Math.min(distance, WALK_SPEED * delta)
    group.position.x += (dx / distance) * step
    group.position.z += (dz / distance) * step
    group.rotation.y = Math.atan2(dx, dz)
  } else {
    tracker.walkDistance += STROLL_SPEED * delta
    const next = routePoint(tracker.walkDistance)
    if (next.x !== group.position.x || next.z !== group.position.z) {
      group.rotation.y = Math.atan2(next.x - group.position.x, next.z - group.position.z)
    }
    group.position.x = next.x
    group.position.z = next.z
  }
  group.position.y = MathUtils.damp(group.position.y, groundHeight(group.position), POSE_SHARPNESS, delta)
  group.rotation.x = MathUtils.damp(group.rotation.x, 0, POSE_SHARPNESS, delta)
}
