import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import type { ActivityId } from '../../domain/types'
import { Block } from './Block'

interface Station {
  position: [number, number, number]
  rotation: [number, number]
}

/** Where Raul stands for each activity: [x, y, z] plus [pitch, yaw]. */
const STATIONS: Record<ActivityId, Station> = {
  idle: { position: [0.5, 0, 1], rotation: [0, 0] },
  work: { position: [-3, 0, -3.1], rotation: [0, Math.PI] },
  study: { position: [0.6, 0, -3.6], rotation: [0, Math.PI] },
  eat: { position: [-3.4, 0, 1.3], rotation: [0, 0] },
  sleep: { position: [3.4, 0.75, -2.1], rotation: [-Math.PI / 2, 0] },
  family: { position: [-4.4, 0, 3.5], rotation: [0, -Math.PI / 2] },
}

const WALK_SPEED = 3
const COLORS = { skin: '#c68e6a', hair: '#2b1d14', hoodie: '#2f6fd6', pants: '#2a2a3a', shoes: '#151515' }

export function Raul({ activity, reducedMotion }: { activity: ActivityId; reducedMotion: boolean }) {
  const root = useRef<Group>(null)
  const body = useRef<Group>(null)

  useFrame((state, delta) => {
    const group = root.current
    if (!group || !body.current) return
    const target = STATIONS[activity]
    const [tx, ty, tz] = target.position
    const dx = tx - group.position.x
    const dz = tz - group.position.z
    const distance = Math.hypot(dx, dz)
    const walking = distance > 0.05

    if (walking) {
      const stepLength = Math.min(distance, WALK_SPEED * delta)
      group.position.x += (dx / distance) * stepLength
      group.position.z += (dz / distance) * stepLength
      group.position.y += (0 - group.position.y) * Math.min(1, delta * 10)
      group.rotation.x += (0 - group.rotation.x) * Math.min(1, delta * 10)
      group.rotation.y = Math.atan2(dx, dz)
    } else {
      group.position.set(tx, group.position.y + (ty - group.position.y) * Math.min(1, delta * 6), tz)
      group.rotation.x += (target.rotation[0] - group.rotation.x) * Math.min(1, delta * 6)
      group.rotation.y = target.rotation[1]
    }

    const t = state.clock.elapsedTime
    body.current.position.y = reducedMotion ? 0 : walking ? Math.abs(Math.sin(t * 12)) * 0.08 : Math.sin(t * 2) * 0.02
  })

  return (
    <group ref={root} position={STATIONS.idle.position}>
      <group ref={body}>
        <Block size={[0.22, 0.7, 0.25]} position={[-0.14, 0.35, 0]} color={COLORS.pants} />
        <Block size={[0.22, 0.7, 0.25]} position={[0.14, 0.35, 0]} color={COLORS.pants} />
        <Block size={[0.24, 0.1, 0.32]} position={[-0.14, 0.05, 0.04]} color={COLORS.shoes} />
        <Block size={[0.24, 0.1, 0.32]} position={[0.14, 0.05, 0.04]} color={COLORS.shoes} />
        <Block size={[0.6, 0.65, 0.32]} position={[0, 1.02, 0]} color={COLORS.hoodie} />
        <Block size={[0.16, 0.6, 0.2]} position={[-0.39, 1.02, 0]} color={COLORS.hoodie} />
        <Block size={[0.16, 0.6, 0.2]} position={[0.39, 1.02, 0]} color={COLORS.hoodie} />
        <Block size={[0.45, 0.45, 0.42]} position={[0, 1.58, 0]} color={COLORS.skin} />
        <Block size={[0.5, 0.14, 0.46]} position={[0, 1.83, -0.01]} color={COLORS.hair} />
        <Block size={[0.5, 0.3, 0.1]} position={[0, 1.66, -0.2]} color={COLORS.hair} />
        <Block size={[0.07, 0.07, 0.02]} position={[-0.1, 1.6, 0.215]} color="#111111" />
        <Block size={[0.07, 0.07, 0.02]} position={[0.1, 1.6, 0.215]} color="#111111" />
      </group>
    </group>
  )
}
