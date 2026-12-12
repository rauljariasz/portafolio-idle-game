import { useMemo } from 'react'
import { HOUSE_INTERIOR, TREES, isInside } from '../../world/layout'
import { Block } from './Block'
import { seededRandom } from './seededRandom'

const GRASS = '#6cbf4f'
const PATH_Z = { from: HOUSE_INTERIOR.maxZ, to: 11.6 }
const STREET_Z = 13.8
const FLOWER_COLORS = ['#f2d04a', '#e8667a', '#ffffff', '#b57cf2']

/** Ground, path, street and vegetation around the house. */
export function Outdoors() {
  const decorations = useMemo(() => buildDecorations(), [])

  return (
    <group>
      {/* Ground extends well past the walkable area and fades into the fog. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[160, 160]} />
        <meshLambertMaterial color={GRASS} />
      </mesh>

      {decorations.grass.map((g, i) => (
        <Block key={`g${i}`} size={[g.size, 0.08, g.size]} position={[g.x, 0.02, g.z]} color={g.color} castShadow={false} />
      ))}

      {/* Stone path from the door to the sidewalk. */}
      {Array.from({ length: Math.ceil(PATH_Z.to - PATH_Z.from) }, (_, i) => (
        <Block key={`p${i}`} size={[1.5, 0.08, 0.85]} position={[0, 0.03, PATH_Z.from + 0.5 + i]} color={i % 2 ? '#cdb98f' : '#c2ad82'} castShadow={false} />
      ))}

      {/* Sidewalk and street. */}
      <Block size={[160, 0.12, 1]} position={[0, 0.05, 12.1]} color="#b9b4ad" castShadow={false} />
      <Block size={[160, 0.06, 3.4]} position={[0, 0.02, STREET_Z]} color="#4a4a57" castShadow={false} />
      {Array.from({ length: 24 }, (_, i) => (
        <Block key={`l${i}`} size={[1.2, 0.08, 0.15]} position={[-46 + i * 4, 0.04, STREET_Z]} color="#f2efe6" castShadow={false} />
      ))}
      <Block size={[160, 0.12, 1]} position={[0, 0.05, 16]} color="#b9b4ad" castShadow={false} />

      {/* Mailbox by the path. */}
      <Block size={[0.12, 1, 0.12]} position={[1.4, 0.5, 11.1]} color="#6b4423" />
      <Block size={[0.4, 0.3, 0.55]} position={[1.4, 1.1, 11.1]} color="#d1495b" />

      {TREES.map((tree, i) => (
        <Tree key={`t${i}`} x={tree.x} z={tree.z} scale={decorations.treeScales[i] ?? 1} />
      ))}

      {decorations.bushes.map((b, i) => (
        <mesh key={`b${i}`} position={[b.x, 0.35, b.z]} castShadow receiveShadow>
          <icosahedronGeometry args={[0.5, 0]} />
          <meshLambertMaterial color="#3f8f3a" flatShading />
        </mesh>
      ))}

      {decorations.flowers.map((f, i) => (
        <Block key={`f${i}`} size={[0.14, 0.14, 0.14]} position={[f.x, 0.12, f.z]} color={f.color} castShadow={false} />
      ))}
    </group>
  )
}

function Tree({ x, z, scale }: { x: number; z: number; scale: number }) {
  return (
    <group position={[x, 0, z]} scale={scale}>
      <Block size={[0.4, 1.4, 0.4]} position={[0, 0.7, 0]} color="#6b4423" />
      <mesh position={[0, 2, 0]} castShadow>
        <coneGeometry args={[1.3, 1.6, 6]} />
        <meshLambertMaterial color="#2f7d3a" flatShading />
      </mesh>
      <mesh position={[0, 2.8, 0]} castShadow>
        <coneGeometry args={[1, 1.4, 6]} />
        <meshLambertMaterial color="#3a9446" flatShading />
      </mesh>
    </group>
  )
}

/** Random decorations kept clear of the house, path, street and trees. */
function buildDecorations() {
  const rng = seededRandom(7)
  const free = (x: number, z: number, margin: number) =>
    !isInside({ x, z }, { minX: HOUSE_INTERIOR.minX - margin, maxX: HOUSE_INTERIOR.maxX + margin, minZ: HOUSE_INTERIOR.minZ - margin, maxZ: HOUSE_INTERIOR.maxZ + margin }) &&
    !(Math.abs(x) < 1.4 && z > 3 && z < 12.5) &&
    z < 11.4 &&
    TREES.every((t) => Math.hypot(t.x - x, t.z - z) > 1.4)
  const randomPoint = () => ({ x: (rng() - 0.5) * 44, z: -16 + rng() * 27 })

  const grass: { x: number; z: number; size: number; color: string }[] = []
  while (grass.length < 140) {
    const p = randomPoint()
    if (free(p.x, p.z, 0.2)) grass.push({ ...p, size: 0.4 + rng() * 0.8, color: rng() > 0.5 ? '#5fae45' : '#79c95a' })
  }

  const bushes: { x: number; z: number }[] = []
  while (bushes.length < 14) {
    const p = randomPoint()
    if (free(p.x, p.z, 1)) bushes.push(p)
  }

  const flowers: { x: number; z: number; color: string }[] = []
  while (flowers.length < 60) {
    const p = randomPoint()
    if (free(p.x, p.z, 0.4)) flowers.push({ ...p, color: FLOWER_COLORS[Math.floor(rng() * FLOWER_COLORS.length)] ?? '#ffffff' })
  }

  const treeScales = TREES.map(() => 0.85 + rng() * 0.4)
  return { grass, bushes, flowers, treeScales }
}
