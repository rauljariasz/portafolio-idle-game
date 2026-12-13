import { FURNITURE } from '../../../world/layout'
import { Block } from '../Block'
import { FACE, FLOOR_Y, Chair, Plant } from './parts'

const CABINET = '#4f8f8a'
const COUNTERTOP = '#d8b98a'

/** Kitchen and dining: L-shaped counters, stove with hood, fridge, and a table for the five of them. */
export function Kitchen({ coffee, mealPrep }: { coffee: boolean; mealPrep: boolean }) {
  const { counterBack, counterSide, fridge, table } = FURNITURE
  return (
    <group>
      {/* Counter along the bedroom wall: sink and appliances. */}
      <group position={[counterBack.x, FLOOR_Y, counterBack.z]}>
        <Block size={[counterBack.width, 0.82, counterBack.depth]} position={[0, 0.41, 0]} color={CABINET} />
        <Block size={[counterBack.width + 0.04, 0.06, counterBack.depth + 0.04]} position={[0, 0.85, 0]} color={COUNTERTOP} />
        {[-1.6, -0.8, 0, 0.8, 1.6].map((x) => (
          <Block key={x} size={[0.04, 0.6, 0.02]} position={[x, 0.42, counterBack.depth / 2 + 0.01]} color="#3b6f6b" />
        ))}
        <Block size={[0.7, 0.03, 0.42]} position={[1, 0.88, 0.02]} color="#b8c2c8" castShadow={false} />
        <Block size={[0.06, 0.25, 0.06]} position={[1, 1.0, -0.2]} color="#b8c2c8" />
        {coffee && (
          <group position={[1.85, 0.88, -0.05]}>
            <Block size={[0.3, 0.45, 0.3]} position={[0, 0.22, 0]} color="#1b1d2a" />
            <Block size={[0.12, 0.12, 0.12]} position={[0, 0.07, 0.18]} color="#ffffff" />
          </group>
        )}
        {mealPrep &&
          [-1.6, -1.25, -0.9].map((x) => <Block key={x} size={[0.28, 0.15, 0.28]} position={[x, 0.96, 0]} color="#3ddc97" />)}
      </group>

      {/* Counter along the outer wall: stove, hood and upper cabinets. */}
      <group position={[counterSide.x, FLOOR_Y, counterSide.z]}>
        <Block size={[counterSide.width, 0.82, counterSide.depth]} position={[0, 0.41, 0]} color={CABINET} />
        <Block size={[counterSide.width + 0.04, 0.06, counterSide.depth + 0.04]} position={[0, 0.85, 0]} color={COUNTERTOP} />
        <Block size={[0.6, 0.03, 0.62]} position={[0.02, 0.89, 0]} color="#2b2e3f" castShadow={false} />
        {[-0.15, 0.15].map((dx) =>
          [-0.15, 0.15].map((dz) => <Block key={`${dx}${dz}`} size={[0.16, 0.02, 0.16]} position={[dx, 0.91, dz]} color="#6b6f7a" castShadow={false} />),
        )}
        <Block size={[0.03, 0.45, 0.55]} position={[counterSide.width / 2 + 0.01, 0.42, 0]} color="#1b1d2a" />
      </group>
      <Block size={[0.55, 0.35, 0.75]} position={[FACE.left + 0.28, 2, counterSide.z]} color="#9aa0a6" />
      {[0.55, 2.45].map((z) => (
        <Block key={z} size={[0.4, 0.6, 0.7]} position={[FACE.left + 0.2, 1.95, z]} color={CABINET} />
      ))}

      <group position={[fridge.x, FLOOR_Y, fridge.z]}>
        <Block size={[fridge.width, 1.9, fridge.depth]} position={[0, 0.95, 0]} color="#e3e8ec" />
        <Block size={[fridge.width - 0.04, 0.03, 0.02]} position={[0, 1.25, fridge.depth / 2 + 0.01]} color="#b8c2c8" />
        <Block size={[0.04, 0.4, 0.04]} position={[-0.28, 1.5, fridge.depth / 2 + 0.03]} color="#9aa0a6" />
        <Block size={[0.04, 0.4, 0.04]} position={[-0.28, 0.9, fridge.depth / 2 + 0.03]} color="#9aa0a6" />
      </group>

      {/* Dining table: Raul eats on the near side (x -4.1). */}
      <group position={[table.x, FLOOR_Y, table.z]}>
        <Block size={[table.width, 0.08, table.depth]} position={[0, 0.76, 0]} color="#b07a4f" />
        {[-1, 1].map((sx) =>
          [-1, 1].map((sz) => (
            <Block key={`${sx}${sz}`} size={[0.08, 0.72, 0.08]} position={[sx * (table.width / 2 - 0.1), 0.36, sz * (table.depth / 2 - 0.1)]} color="#8a5e33" />
          )),
        )}
        <Block size={[0.4, 0.1, 0.4]} position={[0, 0.85, 0]} color="#f4efe4" />
        <Block size={[0.12, 0.12, 0.12]} position={[-0.06, 0.95, 0.02]} color="#d1495b" />
        <Block size={[0.12, 0.12, 0.12]} position={[0.08, 0.95, -0.05]} color="#e8b04a" />
      </group>
      <Chair x={-5.1} z={2.25} yaw={0} />
      <Chair x={-4.1} z={2.25} yaw={0} />
      <Chair x={-5.1} z={4.35} yaw={Math.PI} />
      <Chair x={-4.1} z={4.35} yaw={Math.PI} />
      <Chair x={-6.05} z={3.3} yaw={Math.PI / 2} />

      <Plant x={-7.3} z={4.85} />
    </group>
  )
}
