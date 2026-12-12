import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useState } from 'react'
import type { ActivityId } from '../../domain/types'
import { Raul } from './Raul'
import { Room } from './Room'

/** Internal render height in pixels. The canvas is upscaled with nearest-neighbor for the pixel look. */
const PIXEL_HEIGHT = 270

function usePixelRatio() {
  const compute = () => PIXEL_HEIGHT / Math.max(1, window.innerHeight)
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

/** Keeps the isometric camera aimed at the room and zoomed to fit the viewport. */
function CameraRig() {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  useEffect(() => {
    camera.lookAt(0, 0, 0)
    camera.zoom = Math.min(size.width, size.height) / 15
    // Portrait screens: push the room below the status panel without changing the isometric angle.
    const portrait = size.height > size.width
    camera.setViewOffset(size.width, size.height, 0, portrait ? -size.height * 0.1 : 0, size.width, size.height)
    camera.updateProjectionMatrix()
  }, [camera, size])
  return null
}

export function GameScene({ activity }: { activity: ActivityId }) {
  const dpr = usePixelRatio()
  const reducedMotion = useReducedMotion()
  return (
    <Canvas
      className="scene"
      dpr={dpr}
      shadows="basic"
      orthographic
      flat
      gl={{ antialias: false }}
      camera={{ position: [12, 11, 12], near: 0.1, far: 100 }}
      aria-label="Raúl's house"
      role="img"
    >
      <color attach="background" args={['#14111c']} />
      <ambientLight intensity={0.9} />
      <directionalLight
        position={[6, 12, 4]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[512, 512]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />
      <CameraRig />
      <Room />
      <Raul activity={activity} reducedMotion={reducedMotion} />
    </Canvas>
  )
}
