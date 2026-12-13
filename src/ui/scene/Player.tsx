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
} from '../../world/layout'
import { moveWithCollisions } from '../../world/movement'
import type { InputController } from '../input/inputController'
import { frameDelta } from './frame'
import { RaulModel, type RaulAnimation } from './RaulModel'

const WALK_SPEED = 4
const INPUT_DEADZONE = 0.2
const POSE_SHARPNESS = 8

/** Player position shared with the camera and the house cutaway. Mutated every frame. */
export interface PlayerTracker {
  x: number
  z: number
  inside: boolean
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
  const animation = useRef<RaulAnimation>({ posture: 'stand', walking: false, holdingBook: false })
  const nearby = useRef<Interactable | null>(null)
  const previousActivity = useRef<ActivityId>(activity)
  const colliders = useMemo(() => collidersFor(upgrades), [upgrades])

  // Initial placement: at the activity pose if one is running (e.g. after reload), else at spawn.
  useEffect(() => {
    const group = root.current
    if (!group) return
    const running = findInteractable(activity)
    if (running) {
      const [x, y, z] = running.pose.position
      group.position.set(x, y, z)
    } else {
      group.position.set(SPAWN.x, 0, SPAWN.z)
    }
    // Only on mount: later changes are handled by the walking logic.
  }, [])

  // When an activity ends (finished or cancelled), step back to its interaction point.
  useEffect(() => {
    const ended = findInteractable(previousActivity.current)
    previousActivity.current = activity
    const group = root.current
    if (activity === 'idle' && ended && group) {
      group.position.set(ended.standPoint.x, 0, ended.standPoint.z)
      group.rotation.x = 0
    }
  }, [activity])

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
      group.position.y = MathUtils.damp(group.position.y, arrived ? ty : 0, POSE_SHARPNESS, delta)
      const lying = arrived && running.pose.posture === 'lie'
      group.rotation.x = MathUtils.damp(group.rotation.x, lying ? -Math.PI / 2 : 0, POSE_SHARPNESS, delta)
      animation.current = {
        posture: arrived ? running.pose.posture : 'stand',
        walking: !arrived,
        holdingBook: arrived && activity === 'study',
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
      group.position.y = MathUtils.damp(group.position.y, 0, POSE_SHARPNESS, delta)
      group.rotation.x = MathUtils.damp(group.rotation.x, 0, POSE_SHARPNESS, delta)
      animation.current = { posture: 'stand', walking: moving, holdingBook: false }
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
      <RaulModel animation={animation} reducedMotion={reducedMotion} />
    </group>
  )
}
