import { FURNITURE } from '../../../world/layout'
import { Block } from '../Block'
import { FLOOR_Y, Plant, Rug } from './parts'

/** Hall and living: TV, a runner from the front door, coat rack and doormat. */
export function Hall() {
  const { tvStand } = FURNITURE
  return (
    <group>
      <Rug x={0} z={2.3} width={1.3} depth={3.6} color="#b0413e" border="#7a2a28" />
      <Doormat />

      {/* TV against the office wall, screen facing the hall. */}
      <group position={[tvStand.x, FLOOR_Y, tvStand.z]}>
        <Block size={[tvStand.width, 0.5, tvStand.depth]} position={[0, 0.25, 0]} color="#3b2a1f" />
        <Block size={[0.06, 0.72, 1.25]} position={[0.08, 0.95, 0]} color="#111111" />
        <Block size={[0.02, 0.62, 1.12]} position={[0.04, 0.95, 0]} color="#4aa3e8" castShadow={false} />
        <Block size={[0.12, 0.2, 0.3]} position={[0.08, 0.6, 0]} color="#111111" />
      </group>

      <group position={[-1.6, FLOOR_Y, 4.85]}>
        <Block size={[0.08, 1.7, 0.08]} position={[0, 0.85, 0]} color="#6b4423" />
        <Block size={[0.4, 0.05, 0.05]} position={[0, 1.6, 0]} color="#6b4423" />
        <Block size={[0.22, 0.45, 0.12]} position={[0.15, 1.3, 0]} color="#2f6fd6" />
      </group>
      <Plant x={1.55} z={4.8} scale={0.8} />
    </group>
  )
}

/** Coir doormat inside the front door: tan fibers, dark border and ribs so it reads as a mat from above. */
function Doormat() {
  return (
    <group position={[0, 0, 4.8]}>
      <Rug x={0} z={0} width={1.1} depth={0.6} color="#c9a064" border="#5a3a22" />
      {[-0.3, -0.1, 0.1, 0.3].map((x) => (
        <Block key={x} size={[0.07, 0.02, 0.32]} position={[x, FLOOR_Y + 0.03, 0]} color="#a87d45" castShadow={false} />
      ))}
    </group>
  )
}

