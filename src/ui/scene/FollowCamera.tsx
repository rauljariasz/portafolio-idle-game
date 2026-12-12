import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { Fog, Vector3 } from 'three'
import type { PlayerTracker } from './Player'

/** LoL-style camera: tilted ~55° from above, trailing the player from the south. */
const BASE_OFFSET = new Vector3(0, 19, 13)
const FOLLOW_SPEED = 5
const LOOK_HEIGHT = 0.8

/**
 * Narrow (portrait) screens see little horizontally with a fixed vertical FOV,
 * so the camera backs off proportionally to keep a similar width of the world in view.
 */
function distanceFactor(aspect: number): number {
  return Math.min(2.2, Math.max(1, 0.95 / aspect))
}

export function FollowCamera({ tracker }: { tracker: PlayerTracker }) {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const scene = useThree((s) => s.scene)
  const offset = useMemo(
    () => BASE_OFFSET.clone().multiplyScalar(distanceFactor(size.width / Math.max(1, size.height))),
    [size.width, size.height],
  )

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
    camera.lookAt(tracker.x, LOOK_HEIGHT, tracker.z)
  }, [camera, offset, scene, size, tracker])

  useFrame((_, delta) => {
    const ease = Math.min(1, delta * FOLLOW_SPEED)
    camera.position.x += (tracker.x + offset.x - camera.position.x) * ease
    camera.position.y += (offset.y - camera.position.y) * ease
    camera.position.z += (tracker.z + offset.z - camera.position.z) * ease
    camera.lookAt(camera.position.x - offset.x, LOOK_HEIGHT, camera.position.z - offset.z)
  })

  return null
}
