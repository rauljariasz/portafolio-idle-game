import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import type { ActivityId, UpgradeId } from '../../domain/types'
import { SPAWN, type Interactable } from '../../world/layout'
import type { InputController } from '../input/inputController'
import { Family } from './Family'
import { FollowCamera } from './FollowCamera'
import { House } from './House'
import { Outdoors } from './Outdoors'
import type { Vec2 } from '../../world/movement'
import { useI18n } from '../i18n/LocaleProvider'
import { RaulMeal, useMealFill } from './RaulMeal'
import { Player, type PlayerTracker } from './Player'

/**
 * Internal render budget in pixels (~560x320 on a 16:9 screen). The canvas is upscaled with
 * nearest-neighbor for the pixel look; using an area budget keeps pixels square-ish on any aspect.
 */
const PIXEL_BUDGET = 180_000
const SKY = '#9ad7f5'

function usePixelRatio() {
  const compute = () => Math.min(1, Math.sqrt(PIXEL_BUDGET / Math.max(1, window.innerWidth * window.innerHeight)))
  const [dpr, setDpr] = useState(compute)
  useEffect(() => {
    const onResize = () => setDpr(compute())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return dpr
}

function useReducedMotion() {
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  return reduced
}

/** Dev-only: exposes the camera, renderer and player tracker for browser debugging. Stripped from production builds. */
function DevBridge({ tracker }: { tracker: PlayerTracker }) {
  const camera = useThree((s) => s.camera)
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  useEffect(() => {
    if (import.meta.env.DEV) Object.assign(window, { __game: { camera, gl, scene, tracker } })
  }, [camera, gl, scene, tracker])
  return null
}

interface GameSceneProps {
  activity: ActivityId
  upgrades: readonly UpgradeId[]
  input: InputController
  onNearbyChange: (item: Interactable | null) => void
  onCancelActivity: () => void
  /** True while the camera is zoomed into the office monitor (Raul is working). */
  onScreenViewChange: (onScreen: boolean) => void
  /** Hunger bar, so Raul's plate empties as he eats. */
  hunger: number
  /** Stop rendering while an opaque overlay (the monitor view) hides the whole scene. */
  paused: boolean
}

export function GameScene({ activity, upgrades, input, onNearbyChange, onCancelActivity, onScreenViewChange, paused, hunger }: GameSceneProps) {
  const dpr = usePixelRatio()
  const reducedMotion = useReducedMotion()
  const mealFill = useMealFill(activity, hunger)
  const sceneLabel = useI18n().t.sceneLabel
  /** Family positions, written by Family every frame and read by the front door. */
  const familyPositions = useRef<readonly Vec2[]>([])
  const tracker = useRef<PlayerTracker>({ x: SPAWN.x, z: SPAWN.z, inside: false, walkDistance: 0 }).current

  return (
    <Canvas
      className="scene"
      frameloop={paused ? 'never' : 'always'}
      dpr={dpr}
      shadows="basic"
      flat
      gl={{ antialias: false }}
      camera={{ fov: 40, near: 0.5, far: 100, position: [0, 13, 15] }}
      aria-label={sceneLabel}
      role="img"
    >
      <color attach="background" args={[SKY]} />
      <fog attach="fog" args={[SKY, 32, 70]} />
      <hemisphereLight args={['#dff3ff', '#5a8a3c', 1.1]} />
      <directionalLight
        position={[8, 16, 6]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />
      <Outdoors upgrades={upgrades} />
      <House tracker={tracker} upgrades={upgrades} people={familyPositions} />
      <Player
        activity={activity}
        upgrades={upgrades}
        input={input}
        tracker={tracker}
        reducedMotion={reducedMotion}
        onNearbyChange={onNearbyChange}
        onCancelActivity={onCancelActivity}
      />
      <RaulMeal activity={activity} fill={mealFill} tracker={tracker} reducedMotion={reducedMotion} />
      <Family activity={activity} mealFill={mealFill} positions={familyPositions} upgrades={upgrades} tracker={tracker} reducedMotion={reducedMotion} />
      <FollowCamera tracker={tracker} focusScreen={activity === 'work'} onScreenViewChange={onScreenViewChange} />
      <DevBridge tracker={tracker} />
    </Canvas>
  )
}
