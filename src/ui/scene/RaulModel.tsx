import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import type { Posture } from '../../world/layout'
import { Block } from './Block'

const COLORS = { skin: '#c68e6a', hair: '#2b1d14', hoodie: '#2f6fd6', pants: '#2a2a3a', shoes: '#151515', book: '#d1495b' }
const HIP_HEIGHT = 0.7

export interface RaulAnimation {
  posture: Posture
  walking: boolean
  holdingBook: boolean
}

/**
 * Blocky Raul. Feet at y = 0, facing +z. Limbs pivot at hip/shoulder so poses are simple rotations.
 * `animation` is a mutable ref read every frame (no re-render per frame).
 */
export function RaulModel({ animation, reducedMotion }: { animation: { current: RaulAnimation }; reducedMotion: boolean }) {
  const body = useRef<Group>(null)
  const leftLeg = useRef<Group>(null)
  const rightLeg = useRef<Group>(null)
  const leftArm = useRef<Group>(null)
  const rightArm = useRef<Group>(null)
  const book = useRef<Group>(null)

  useFrame((state, delta) => {
    if (!body.current || !leftLeg.current || !rightLeg.current || !leftArm.current || !rightArm.current || !book.current) return
    const { posture, walking, holdingBook } = animation.current
    const t = state.clock.elapsedTime
    const swing = walking && !reducedMotion ? Math.sin(t * 10) * 0.6 : 0
    const ease = Math.min(1, delta * 12)

    const legTarget = posture === 'sit' ? -Math.PI / 2 : 0
    leftLeg.current.rotation.x += (legTarget + swing - leftLeg.current.rotation.x) * ease
    rightLeg.current.rotation.x += (legTarget - swing - rightLeg.current.rotation.x) * ease

    const armTarget = holdingBook ? -1.1 : posture === 'sit' ? -0.9 : 0
    leftArm.current.rotation.x += (armTarget - swing - leftArm.current.rotation.x) * ease
    rightArm.current.rotation.x += (armTarget + swing - rightArm.current.rotation.x) * ease

    const bob = reducedMotion ? 0 : walking ? Math.abs(Math.sin(t * 10)) * 0.06 : posture === 'lie' ? 0 : Math.sin(t * 2) * 0.015
    const sitDrop = posture === 'sit' ? -0.25 : 0
    body.current.position.y += (sitDrop + bob - body.current.position.y) * ease
    book.current.visible = holdingBook
  })

  return (
    <group ref={body}>
      <group ref={leftLeg} position={[-0.14, HIP_HEIGHT, 0]}>
        <Block size={[0.22, 0.7, 0.25]} position={[0, -0.35, 0]} color={COLORS.pants} />
        <Block size={[0.24, 0.1, 0.32]} position={[0, -0.65, 0.04]} color={COLORS.shoes} />
      </group>
      <group ref={rightLeg} position={[0.14, HIP_HEIGHT, 0]}>
        <Block size={[0.22, 0.7, 0.25]} position={[0, -0.35, 0]} color={COLORS.pants} />
        <Block size={[0.24, 0.1, 0.32]} position={[0, -0.65, 0.04]} color={COLORS.shoes} />
      </group>
      <Block size={[0.6, 0.65, 0.32]} position={[0, 1.02, 0]} color={COLORS.hoodie} />
      <group ref={leftArm} position={[-0.39, 1.3, 0]}>
        <Block size={[0.16, 0.6, 0.2]} position={[0, -0.28, 0]} color={COLORS.hoodie} />
        <Block size={[0.14, 0.12, 0.16]} position={[0, -0.62, 0]} color={COLORS.skin} />
      </group>
      <group ref={rightArm} position={[0.39, 1.3, 0]}>
        <Block size={[0.16, 0.6, 0.2]} position={[0, -0.28, 0]} color={COLORS.hoodie} />
        <Block size={[0.14, 0.12, 0.16]} position={[0, -0.62, 0]} color={COLORS.skin} />
      </group>
      <group ref={book} position={[0, 1.25, 0.45]} visible={false}>
        <Block size={[0.5, 0.36, 0.08]} rotation={[-0.5, 0, 0]} color={COLORS.book} />
      </group>
      <Block size={[0.45, 0.45, 0.42]} position={[0, 1.58, 0]} color={COLORS.skin} />
      <Block size={[0.5, 0.14, 0.46]} position={[0, 1.83, -0.01]} color={COLORS.hair} />
      <Block size={[0.5, 0.3, 0.1]} position={[0, 1.66, -0.2]} color={COLORS.hair} />
      <Block size={[0.07, 0.07, 0.02]} position={[-0.1, 1.6, 0.215]} color="#111111" />
      <Block size={[0.07, 0.07, 0.02]} position={[0.1, 1.6, 0.215]} color="#111111" />
    </group>
  )
}
