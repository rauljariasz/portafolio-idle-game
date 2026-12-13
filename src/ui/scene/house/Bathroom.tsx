import { FURNITURE } from '../../../world/layout'
import { Block } from '../Block'
import { FACE, FLOOR_Y, Rug } from './parts'

const PORCELAIN = '#f7f9fa'

/** Bathroom: tub, sink cabinet with a mirror, toilet, bath mat and a towel. */
export function Bathroom() {
  const { bathtub, sink, toilet } = FURNITURE
  return (
    <group>
      <group position={[bathtub.x, FLOOR_Y, bathtub.z]}>
        <Block size={[bathtub.width, 0.55, bathtub.depth]} position={[0, 0.28, 0]} color={PORCELAIN} />
        <Block size={[bathtub.width - 0.2, 0.04, bathtub.depth - 0.2]} position={[0, 0.5, 0]} color="#7cc4e4" castShadow={false} />
        <Block size={[0.08, 0.25, 0.08]} position={[-0.45, 0.65, -bathtub.depth / 2 + 0.08]} color="#b8c2c8" />
      </group>

      <group position={[sink.x, FLOOR_Y, sink.z]}>
        <Block size={[sink.width, 0.8, sink.depth]} position={[0, 0.4, 0]} color="#4f8f8a" />
        <Block size={[sink.width + 0.04, 0.06, sink.depth + 0.04]} position={[0, 0.83, 0]} color={PORCELAIN} />
        <Block size={[0.4, 0.02, 0.25]} position={[0, 0.87, 0.04]} color="#b8dcea" castShadow={false} />
        <Block size={[0.05, 0.16, 0.05]} position={[0, 0.94, -0.15]} color="#b8c2c8" />
      </group>
      <group position={[sink.x, 1.6, FACE.back + 0.03]}>
        <Block size={[0.62, 0.74, 0.04]} color="#e8b04a" castShadow={false} />
        <Block size={[0.52, 0.64, 0.02]} position={[0, 0, 0.025]} color="#bfe3f2" castShadow={false} />
      </group>

      {/* Toilet with the tank against the hall-side wall. */}
      <group position={[toilet.x, FLOOR_Y, toilet.z]}>
        <Block size={[0.36, 0.38, 0.34]} position={[-0.04, 0.19, 0]} color={PORCELAIN} />
        <Block size={[0.44, 0.06, 0.4]} position={[-0.06, 0.41, 0]} color="#e3e8ea" />
        <Block size={[0.16, 0.5, 0.42]} position={[0.17, 0.5, 0]} color={PORCELAIN} />
      </group>

      <Rug x={-0.6} z={-3.35} width={1.1} depth={0.6} color="#7cc4e4" border="#4f8f8a" />
      <Block size={[0.04, 0.6, 0.5]} position={[-1.88, 1.3, -3.4]} color="#d1495b" castShadow={false} />
    </group>
  )
}
