import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import { Block } from './Block'

/** Top of the dining table (Kitchen.tsx: table top block on the floor slab). */
export const TABLE_TOP_Y = 0.9
/** How far in front of a chair, toward the table, the plate sits. */
const PLATE_REACH = 0.6

export interface PlateState {
  visible: boolean
  /** 1 = full plate, 0 = empty. Shown in three stages: full, half, crumbs. */
  fill: number
}

/** Plate position for someone sitting at `seat` facing `yaw`. */
export function platePosition(seat: { x: number; z: number }, yaw: number): [number, number, number] {
  return [seat.x + Math.sin(yaw) * PLATE_REACH, TABLE_TOP_Y, seat.z + Math.cos(yaw) * PLATE_REACH]
}

/**
 * A plate of food that empties in stages, with pixel steam while it is still hot.
 * `state` is a mutable ref read every frame, like the person animations.
 */
export function Plate({
  position,
  state,
  reducedMotion,
}: {
  position: [number, number, number]
  state: { current: PlateState }
  reducedMotion: boolean
}) {
  const root = useRef<Group>(null)
  const full = useRef<Group>(null)
  const half = useRef<Group>(null)
  const crumbs = useRef<Group>(null)
  const steam = useRef<Group>(null)

  useFrame(({ clock }) => {
    if (!root.current || !full.current || !half.current || !crumbs.current || !steam.current) return
    const { visible, fill } = state.current
    root.current.visible = visible
    if (!visible) return
    full.current.visible = fill > 0.66
    half.current.visible = fill > 0.33 && fill <= 0.66
    crumbs.current.visible = fill <= 0.33
    steam.current.visible = fill > 0.33 && !reducedMotion
    steam.current.children.forEach((puff, i) => {
      const cycle = (clock.elapsedTime * 0.6 + i / 3) % 1
      puff.position.y = 0.12 + cycle * 0.45
      puff.position.x = Math.sin((cycle + i) * 6) * 0.05
      puff.scale.setScalar(1 - cycle * 0.7)
    })
  })

  return (
    <group ref={root} position={position} visible={false}>
      <Block size={[0.42, 0.03, 0.42]} position={[0, 0.015, 0]} color="#f4f7f8" castShadow={false} />
      <Block size={[0.3, 0.035, 0.3]} position={[0, 0.02, 0]} color="#dfe5ea" castShadow={false} />
      <group ref={full}>
        <Block size={[0.16, 0.08, 0.14]} position={[-0.06, 0.07, -0.04]} color="#f6efd9" />
        <Block size={[0.14, 0.07, 0.12]} position={[0.07, 0.07, 0.02]} color="#9a5a34" />
        <Block size={[0.09, 0.08, 0.09]} position={[-0.04, 0.08, 0.08]} color="#4fa846" />
      </group>
      <group ref={half}>
        <Block size={[0.12, 0.05, 0.1]} position={[-0.05, 0.055, -0.03]} color="#f6efd9" />
        <Block size={[0.08, 0.05, 0.08]} position={[0.07, 0.055, 0.04]} color="#9a5a34" />
      </group>
      <group ref={crumbs}>
        <Block size={[0.04, 0.03, 0.04]} position={[-0.05, 0.045, 0.02]} color="#f6efd9" castShadow={false} />
        <Block size={[0.04, 0.03, 0.04]} position={[0.06, 0.045, -0.04]} color="#9a5a34" castShadow={false} />
      </group>
      <group ref={steam}>
        {[0, 1, 2].map((i) => (
          <Block key={i} size={[0.06, 0.06, 0.06]} color="#ffffff" castShadow={false} />
        ))}
      </group>
    </group>
  )
}
