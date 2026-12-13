import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Fog, MathUtils, Vector3 } from 'three'
import { frameDelta } from './frame'
import type { PlayerTracker } from './Player'
import { isSeatedAtDesk, MONITOR_SCREEN, SCREEN_CAMERA } from './screenView'

/** LoL-style camera: tilted ~55° from above, trailing the player from the south. */
const BASE_OFFSET = new Vector3(0, 19, 13)
/** Exponential damping rate: higher follows tighter. Frame-rate independent (see MathUtils.damp). */
const FOLLOW_SHARPNESS = 10
const LOOK_HEIGHT = 0.8
/** Slower damping for the zoom into the monitor, so it reads as a camera move and not a cut. */
const ZOOM_SHARPNESS = 3.5
/** How close (meters) the camera must be to the monitor view before the screen overlay shows. */
const ARRIVED_DISTANCE = 0.08

/**
 * Narrow (portrait) screens see little horizontally with a fixed vertical FOV,
 * so the camera backs off proportionally to keep a similar width of the world in view.
 */
function distanceFactor(aspect: number): number {
  return Math.min(2.2, Math.max(1, 0.95 / aspect))
}

interface FollowCameraProps {
  tracker: PlayerTracker
  /** Zoom into the monitor once Raul is seated (he is working). */
  focusScreen: boolean
  /** Fires when the camera reaches the monitor view, and again when it leaves it. */
  onScreenViewChange: (onScreen: boolean) => void
}

export function FollowCamera({ tracker, focusScreen, onScreenViewChange }: FollowCameraProps) {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const scene = useThree((s) => s.scene)
  const offset = useMemo(
    () => BASE_OFFSET.clone().multiplyScalar(distanceFactor(size.width / Math.max(1, size.height))),
    [size.width, size.height],
  )
  const look = useRef(new Vector3(tracker.x, LOOK_HEIGHT, tracker.z)).current
  const onScreen = useRef(false)

  // Snap on mount / resize so the first frame does not fly in from the origin.
  // Portrait: shift the projection so Raul sits below the status panel, without changing the angle.
  useEffect(() => {
    const portrait = size.height > size.width
    if ('setViewOffset' in camera) {
      camera.setViewOffset(size.width, size.height, 0, portrait ? -size.height * 0.12 : 0, size.width, size.height)
      camera.updateProjectionMatrix()
    }
    // Fog starts a bit past the player, whatever the camera distance.
    if (scene.fog instanceof Fog) {
      const distance = offset.length()
      scene.fog.near = distance + 10
      scene.fog.far = distance + 45
    }
    camera.position.set(tracker.x + offset.x, offset.y, tracker.z + offset.z)
    look.set(tracker.x, LOOK_HEIGHT, tracker.z)
    camera.lookAt(look)
  }, [camera, look, offset, scene, size, tracker])

  useFrame((_, rawDelta) => {
    // Same clamped delta as the player, and damping that converges identically at any frame rate:
    // irregular mobile frames no longer make the camera alternate between lagging and jumping.
    const dt = frameDelta(rawDelta)
    const zoom = focusScreen && isSeatedAtDesk(tracker)
    const target = zoom ? SCREEN_CAMERA : { x: tracker.x + offset.x, y: offset.y, z: tracker.z + offset.z }
    const lookTarget = zoom ? MONITOR_SCREEN : { x: tracker.x, y: LOOK_HEIGHT, z: tracker.z }
    // Leaving the screen uses the slow rate too, so the camera pulls back instead of snapping out.
    const sharpness = zoom || onScreen.current || camera.position.y < offset.y * 0.5 ? ZOOM_SHARPNESS : FOLLOW_SHARPNESS
    camera.position.x = MathUtils.damp(camera.position.x, target.x, sharpness, dt)
    camera.position.y = MathUtils.damp(camera.position.y, target.y, sharpness, dt)
    camera.position.z = MathUtils.damp(camera.position.z, target.z, sharpness, dt)
    look.x = MathUtils.damp(look.x, lookTarget.x, sharpness, dt)
    look.y = MathUtils.damp(look.y, lookTarget.y, sharpness, dt)
    look.z = MathUtils.damp(look.z, lookTarget.z, sharpness, dt)
    camera.lookAt(look)

    const arrived =
      zoom && Math.hypot(camera.position.x - target.x, camera.position.y - target.y, camera.position.z - target.z) < ARRIVED_DISTANCE
    if (arrived !== onScreen.current && (arrived || !zoom)) {
      onScreen.current = arrived
      onScreenViewChange(arrived)
    }
  })

  return null
}
