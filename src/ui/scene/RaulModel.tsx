import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import type { Posture } from '../../world/layout'
import { Block } from './Block'

/** Palette taken from Raul's reference photo: black tee, warm tan skin, black hair with a high fade. */
const COLORS = {
  skin: '#d6a27c',
  fade: '#6b5244',
  hair: '#151112',
  brows: '#1b1414',
  eyes: '#2a1a12',
  mouth: '#b9756a',
  tee: '#1d2224',
  pants: '#34405a',
  shoes: '#e8e8e8',
  book: '#d1495b',
}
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
      <Block size={[0.6, 0.65, 0.32]} position={[0, 1.02, 0]} color={COLORS.tee} />
      {/* Neck */}
      <Block size={[0.2, 0.08, 0.2]} position={[0, 1.37, 0]} color={COLORS.skin} />
      {[-1, 1].map((side) => (
        <group key={side} ref={side < 0 ? leftArm : rightArm} position={[side * 0.39, 1.3, 0]}>
          {/* Short sleeve, bare forearm */}
          <Block size={[0.18, 0.24, 0.22]} position={[0, -0.1, 0]} color={COLORS.tee} />
          <Block size={[0.14, 0.42, 0.17]} position={[0, -0.42, 0]} color={COLORS.skin} />
        </group>
      ))}
      <group ref={book} position={[0, 1.25, 0.45]} visible={false}>
        <Block size={[0.5, 0.36, 0.08]} rotation={[-0.5, 0, 0]} color={COLORS.book} />
      </group>
      <Head />
    </group>
  )
}

/** Head from the reference photo: high fade on the sides, voluminous quiff on top, thick brows. */
function Head() {
  return (
    <group position={[0, 1.6, 0]}>
      <Block size={[0.44, 0.46, 0.42]} color={COLORS.skin} />
      {/* Ears */}
      <Block size={[0.05, 0.12, 0.08]} position={[-0.245, 0, 0]} color={COLORS.skin} />
      <Block size={[0.05, 0.12, 0.08]} position={[0.245, 0, 0]} color={COLORS.skin} />
      {/* Fade: short hair hugging the sides and back */}
      <Block size={[0.46, 0.16, 0.36]} position={[0, 0.15, -0.04]} color={COLORS.fade} castShadow={false} />
      <Block size={[0.46, 0.34, 0.06]} position={[0, 0.05, -0.2]} color={COLORS.fade} castShadow={false} />
      {/* Quiff: tall on top, pushed up at the front */}
      <Block size={[0.4, 0.14, 0.4]} position={[0, 0.29, -0.01]} color={COLORS.hair} />
      <Block size={[0.34, 0.1, 0.22]} position={[0.02, 0.38, 0.06]} color={COLORS.hair} />
      <Block size={[0.12, 0.08, 0.1]} position={[0.08, 0.44, 0.12]} color={COLORS.hair} />
      {/* Face */}
      <Block size={[0.13, 0.04, 0.02]} position={[-0.1, 0.09, 0.215]} color={COLORS.brows} castShadow={false} />
      <Block size={[0.13, 0.04, 0.02]} position={[0.1, 0.09, 0.215]} color={COLORS.brows} castShadow={false} />
      <Block size={[0.07, 0.05, 0.02]} position={[-0.1, 0.02, 0.215]} color={COLORS.eyes} castShadow={false} />
      <Block size={[0.07, 0.05, 0.02]} position={[0.1, 0.02, 0.215]} color={COLORS.eyes} castShadow={false} />
      <Block size={[0.06, 0.08, 0.04]} position={[0, -0.04, 0.225]} color="#c98f6c" castShadow={false} />
      <Block size={[0.14, 0.03, 0.02]} position={[0, -0.13, 0.215]} color={COLORS.mouth} castShadow={false} />
    </group>
  )
}
