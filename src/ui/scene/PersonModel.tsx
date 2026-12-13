import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import type { Posture } from '../../world/layout'
import { Block } from './Block'
import { StaticMerge } from './StaticMerge'
import type { Look } from './looks'

const HIP_HEIGHT = 0.7
const BOOK_COLOR = '#d1495b'
/** Seconds per bite. */
const BITE_PERIOD = 2

export interface PersonAnimation {
  posture: Posture
  walking: boolean
  holdingBook: boolean
  /** Kids bounce with their arms up. */
  playing: boolean
  /** Seated at the table: the right hand brings the fork to the mouth. */
  eating: boolean
}

export const RESTING: PersonAnimation = { posture: 'stand', walking: false, holdingBook: false, playing: false, eating: false }

/**
 * Blocky person built from a `Look`. Feet at y = 0, facing +z. Limbs pivot at hip/shoulder so
 * poses are simple rotations. `animation` is a mutable ref read every frame (no re-render per frame).
 * `phase` desyncs idle motion between people.
 */
export function PersonModel({
  look,
  animation,
  reducedMotion,
  phase = 0,
}: {
  look: Look
  animation: { current: PersonAnimation }
  reducedMotion: boolean
  phase?: number
}) {
  const body = useRef<Group>(null)
  const leftLeg = useRef<Group>(null)
  const rightLeg = useRef<Group>(null)
  const leftArm = useRef<Group>(null)
  const rightArm = useRef<Group>(null)
  const book = useRef<Group>(null)
  const fork = useRef<Group>(null)

  useFrame((state, delta) => {
    if (!body.current || !leftLeg.current || !rightLeg.current || !leftArm.current || !rightArm.current || !book.current) return
    const { posture, walking, holdingBook, playing, eating } = animation.current
    const t = state.clock.elapsedTime + phase
    const swing = walking && !reducedMotion ? Math.sin(t * 10) * 0.6 : 0
    const ease = Math.min(1, delta * 12)

    const legTarget = posture === 'sit' ? -Math.PI / 2 : 0
    leftLeg.current.rotation.x += (legTarget + swing - leftLeg.current.rotation.x) * ease
    rightLeg.current.rotation.x += (legTarget - swing - rightLeg.current.rotation.x) * ease

    const wave = playing && !reducedMotion ? Math.sin(t * 8) * 0.4 : 0
    const armTarget = holdingBook ? -1.1 : playing ? -2.6 : posture === 'sit' ? -0.9 : 0
    leftArm.current.rotation.x += (armTarget - swing + wave - leftArm.current.rotation.x) * ease
    // Bite: a quick lift to the mouth, a short hold, then back down to the plate.
    const bite = eating ? (reducedMotion ? 0.3 : Math.max(0, Math.sin((t * Math.PI * 2) / BITE_PERIOD)) ** 0.6) : 0
    const rightTarget = eating ? -0.9 - bite * 1.25 : armTarget + swing - wave
    rightArm.current.rotation.x += (rightTarget - rightArm.current.rotation.x) * ease

    const bob = reducedMotion
      ? 0
      : walking
        ? Math.abs(Math.sin(t * 10)) * 0.06
        : playing
          ? Math.abs(Math.sin(t * 6)) * 0.25
          : posture === 'lie'
            ? 0
            : Math.sin(t * 2) * 0.015
    const sitDrop = posture === 'sit' ? -0.25 : 0
    body.current.position.y += (sitDrop + bob - body.current.position.y) * ease
    book.current.visible = holdingBook
    if (fork.current) fork.current.visible = eating
  })

  const { skin, top, bottom, shoes } = look
  const dress = bottom.kind === 'dress'

  return (
    <group scale={look.scale}>
      <group ref={body}>
        {[-1, 1].map((side) => (
          <group key={side} ref={side < 0 ? leftLeg : rightLeg} position={[side * 0.14, HIP_HEIGHT, 0]}>
            <StaticMerge>
              <Block size={[0.22, 0.7, 0.25]} position={[0, -0.35, 0]} color={dress ? bottom.legs : bottom.color} />
              <Block size={[0.24, 0.1, 0.32]} position={[0, -0.65, 0.04]} color={shoes} />
            </StaticMerge>
            {side > 0 && (
              <group ref={fork} visible={false}>
                <Block size={[0.04, 0.04, 0.3]} position={[0, -0.66, 0.14]} color="#c9ced6" castShadow={false} />
                <Block size={[0.08, 0.06, 0.08]} position={[0, -0.64, 0.3]} color="#e8b04a" castShadow={false} />
              </group>
            )}
          </group>
        ))}

        <StaticMerge>
          {/* Torso */}
          {look.midriff ? (
            <>
              <Block size={[0.56, 0.4, 0.3]} position={[0, 1.15, 0]} color={top.color} />
              <Block size={[0.5, 0.12, 0.27]} position={[0, 0.89, 0]} color={skin} />
              <Block size={[0.58, 0.14, 0.31]} position={[0, 0.77, 0]} color={bottom.color} />
            </>
          ) : (
            <Block size={[0.6, 0.65, 0.32]} position={[0, 1.02, 0]} color={top.color} />
          )}
          {top.collar && <Block size={[0.4, 0.06, 0.34]} position={[0, 1.33, 0]} color={top.collar} />}
          {dress && <Block size={[0.82, 0.38, 0.56]} position={[0, 0.66, 0]} color={bottom.color} />}
          {dress && look.accent && <Block size={[0.3, 0.12, 0.06]} position={[0, 0.98, 0.17]} color={look.accent} />}
          <Block size={[0.2, 0.08, 0.2]} position={[0, 1.37, 0]} color={skin} />
        </StaticMerge>

        {[-1, 1].map((side) => (
          <group key={side} ref={side < 0 ? leftArm : rightArm} position={[side * 0.39, 1.3, 0]}>
            <StaticMerge>
              {top.sleeves === 'long' ? (
                <>
                  <Block size={[0.16, 0.6, 0.2]} position={[0, -0.28, 0]} color={top.color} />
                  <Block size={[0.14, 0.12, 0.16]} position={[0, -0.62, 0]} color={skin} />
                </>
              ) : (
                <>
                  {top.sleeves === 'short' && <Block size={[0.18, 0.24, 0.22]} position={[0, -0.1, 0]} color={top.color} />}
                  <Block
                    size={[0.14, top.sleeves === 'short' ? 0.42 : 0.62, 0.17]}
                    position={[0, top.sleeves === 'short' ? -0.42 : -0.32, 0]}
                    color={skin}
                  />
                </>
              )}
              {side > 0 && look.bag && (
                <Block size={[0.12, 0.28, 0.32]} position={[0.12, -0.5, 0]} color={look.bag} />
              )}
            </StaticMerge>
            {side > 0 && (
              <group ref={fork} visible={false}>
                <Block size={[0.04, 0.04, 0.3]} position={[0, -0.66, 0.14]} color="#c9ced6" castShadow={false} />
                <Block size={[0.08, 0.06, 0.08]} position={[0, -0.64, 0.3]} color="#e8b04a" castShadow={false} />
              </group>
            )}
          </group>
        ))}

        <group ref={book} position={[0, 1.25, 0.45]} visible={false}>
          <Block size={[0.5, 0.36, 0.08]} rotation={[-0.5, 0, 0]} color={BOOK_COLOR} />
        </group>

        <group position={[0, 1.6 + 0.23 * (look.headScale - 1), 0]} scale={look.headScale}>
          <StaticMerge>
            <Head look={look} />
          </StaticMerge>
        </group>
      </group>
    </group>
  )
}

function Head({ look }: { look: Look }) {
  const { skin } = look
  return (
    <group>
      <Block size={[0.44, 0.46, 0.42]} color={skin} />
      <Block size={[0.05, 0.12, 0.08]} position={[-0.245, 0, 0]} color={skin} />
      <Block size={[0.05, 0.12, 0.08]} position={[0.245, 0, 0]} color={skin} />
      <Hair look={look} />
      {/* Face */}
      <Block size={[0.12, 0.035, 0.02]} position={[-0.1, 0.09, 0.215]} color={look.brows} castShadow={false} />
      <Block size={[0.12, 0.035, 0.02]} position={[0.1, 0.09, 0.215]} color={look.brows} castShadow={false} />
      <Block size={[0.07, 0.05, 0.02]} position={[-0.1, 0.02, 0.215]} color="#2a1a12" castShadow={false} />
      <Block size={[0.07, 0.05, 0.02]} position={[0.1, 0.02, 0.215]} color="#2a1a12" castShadow={false} />
      <Block size={[0.06, 0.08, 0.04]} position={[0, -0.04, 0.225]} color={skin} castShadow={false} />
      <Block size={[0.14, 0.03, 0.02]} position={[0, -0.13, 0.215]} color={look.mouth} castShadow={false} />
      {look.glasses && (
        <>
          <Block size={[0.12, 0.1, 0.015]} position={[-0.1, 0.02, 0.228]} color={look.glasses} castShadow={false} />
          <Block size={[0.12, 0.1, 0.015]} position={[0.1, 0.02, 0.228]} color={look.glasses} castShadow={false} />
          <Block size={[0.08, 0.025, 0.015]} position={[0, 0.05, 0.228]} color={look.glasses} castShadow={false} />
        </>
      )}
    </group>
  )
}

function Hair({ look }: { look: Look }) {
  const c = look.hairColor
  switch (look.hair) {
    case 'fade-quiff':
      return (
        <>
          <Block size={[0.46, 0.16, 0.36]} position={[0, 0.15, -0.04]} color={look.fade ?? c} castShadow={false} />
          <Block size={[0.46, 0.34, 0.06]} position={[0, 0.05, -0.2]} color={look.fade ?? c} castShadow={false} />
          <Block size={[0.4, 0.14, 0.4]} position={[0, 0.29, -0.01]} color={c} />
          <Block size={[0.34, 0.1, 0.22]} position={[0.02, 0.38, 0.06]} color={c} />
          <Block size={[0.12, 0.08, 0.1]} position={[0.08, 0.44, 0.12]} color={c} />
        </>
      )
    case 'short':
      return (
        <>
          <Block size={[0.48, 0.14, 0.46]} position={[0, 0.25, -0.01]} color={c} />
          <Block size={[0.48, 0.3, 0.08]} position={[0, 0.08, -0.2]} color={c} />
          <Block size={[0.3, 0.06, 0.06]} position={[-0.06, 0.17, 0.2]} color={c} />
        </>
      )
    case 'cap-back':
      return (
        <>
          <Block size={[0.48, 0.3, 0.08]} position={[0, 0.06, -0.2]} color={c} />
          <Block size={[0.5, 0.16, 0.48]} position={[0, 0.27, 0]} color={look.accent ?? c} />
          <Block size={[0.36, 0.04, 0.22]} position={[0, 0.21, -0.33]} color={look.accent ?? c} />
          <Block size={[0.12, 0.08, 0.02]} position={[0, 0.27, 0.245]} color="#ffffff" castShadow={false} />
        </>
      )
    case 'long-wavy':
      return (
        <>
          <Block size={[0.48, 0.12, 0.46]} position={[0, 0.26, -0.01]} color={c} />
          <Block size={[0.52, 0.7, 0.14]} position={[0, -0.12, -0.2]} color={c} />
          <Block size={[0.08, 0.62, 0.3]} position={[-0.25, -0.1, -0.04]} color={c} />
          <Block size={[0.08, 0.62, 0.3]} position={[0.25, -0.1, -0.04]} color={c} />
          <Block size={[0.2, 0.08, 0.06]} position={[0.1, 0.19, 0.2]} color={c} />
        </>
      )
    case 'pigtails-bow':
      return (
        <>
          <Block size={[0.48, 0.12, 0.46]} position={[0, 0.26, -0.01]} color={c} />
          <Block size={[0.48, 0.34, 0.08]} position={[0, 0.06, -0.2]} color={c} />
          <Block size={[0.4, 0.07, 0.06]} position={[0, 0.2, 0.2]} color={c} />
          {[-1, 1].map((side) => (
            <Block key={side} size={[0.12, 0.42, 0.12]} position={[side * 0.3, -0.12, -0.08]} color={c} />
          ))}
          <Block size={[0.3, 0.12, 0.08]} position={[0, 0.34, -0.05]} color={look.accent ?? c} />
        </>
      )
  }
}
