import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group, Material, Mesh } from 'three'
import { FURNITURE, HOUSE, WALL_BOXES } from '../../world/layout'
import type { Box } from '../../world/movement'
import { Block } from './Block'
import type { PlayerTracker } from './Player'

const WALL_COLOR = '#e8dcc4'
const FRONT_WALL_MIN_Z = HOUSE.depth / 2 - HOUSE.wallThickness

/** House with furniture. Roof and front walls fade out while Raul is inside (cutaway view). */
export function House({ tracker }: { tracker: PlayerTracker }) {
  const occluders = useRef<Group>(null)
  const opacity = useRef(1)

  useFrame((_, delta) => {
    const group = occluders.current
    if (!group) return
    const target = tracker.inside ? 0 : 1
    if (Math.abs(opacity.current - target) < 0.001) return
    opacity.current += (target - opacity.current) * Math.min(1, delta * 8)
    if (Math.abs(opacity.current - target) < 0.01) opacity.current = target
    const value = opacity.current
    group.visible = value > 0.02
    group.traverse((child) => {
      const material = (child as Mesh).material as Material | undefined
      if (!material) return
      material.transparent = value < 1
      material.opacity = value
      material.depthWrite = value >= 1
    })
  })

  const frontWalls = WALL_BOXES.filter((b) => b.minZ >= FRONT_WALL_MIN_Z)
  const otherWalls = WALL_BOXES.filter((b) => b.minZ < FRONT_WALL_MIN_Z)

  return (
    <group>
      {/* Wooden floor */}
      <Block size={[HOUSE.width, 0.1, HOUSE.depth]} position={[0, 0.05, 0]} color="#9c6b43" />
      {otherWalls.map((b, i) => (
        <Wall key={i} box={b} />
      ))}
      <Windows />

      <group ref={occluders}>
        {frontWalls.map((b, i) => (
          <Wall key={i} box={b} />
        ))}
        {/* Wall above the door */}
        <Block size={[HOUSE.doorWidth, 0.7, HOUSE.wallThickness]} position={[0, HOUSE.wallHeight - 0.35, HOUSE.depth / 2 - HOUSE.wallThickness / 2]} color={WALL_COLOR} />
        <Roof />
      </group>

      <Desk />
      <Bookshelf />
      <Bed />
      <KitchenTable />
      <Block size={[2.6, 0.04, 1.8]} position={[0.5, 0.12, 0.6]} color="#b0413e" castShadow={false} />
    </group>
  )
}

function Wall({ box }: { box: Box }) {
  const width = box.maxX - box.minX
  const depth = box.maxZ - box.minZ
  return (
    <Block
      size={[width, HOUSE.wallHeight, depth]}
      position={[(box.minX + box.maxX) / 2, HOUSE.wallHeight / 2, (box.minZ + box.maxZ) / 2]}
      color={WALL_COLOR}
    />
  )
}

function Roof() {
  // A 4-sided cone rotated 45° is a hip roof; scale it to cover the walls with some overhang.
  const overhang = 1
  return (
    <group position={[0, HOUSE.wallHeight, 0]}>
      <mesh
        position={[0, 0.75, 0]}
        rotation={[0, Math.PI / 4, 0]}
        scale={[(HOUSE.width + overhang) / Math.SQRT2, 1.5, (HOUSE.depth + overhang) / Math.SQRT2]}
        castShadow
      >
        <coneGeometry args={[1, 1, 4]} />
        <meshLambertMaterial color="#b0413e" flatShading />
      </mesh>
      <Block size={[0.6, 1.4, 0.6]} position={[2.6, 0.9, -1.5]} color="#7a7a85" />
    </group>
  )
}

function Windows() {
  const glass = '#9fd8ff'
  const outsideX = HOUSE.width / 2 + 0.01
  const outsideZ = -HOUSE.depth / 2 - 0.01
  return (
    <group>
      <Block size={[1.4, 0.9, 0.06]} position={[-1.8, 1.7, outsideZ]} color={glass} castShadow={false} />
      <Block size={[1.4, 0.9, 0.06]} position={[2.8, 1.7, outsideZ]} color={glass} castShadow={false} />
      <Block size={[0.06, 0.9, 1.4]} position={[outsideX, 1.7, 1.5]} color={glass} castShadow={false} />
      <Block size={[0.06, 0.9, 1.4]} position={[-outsideX, 1.7, -0.5]} color={glass} castShadow={false} />
    </group>
  )
}

function Desk() {
  const { x, z, width, depth } = FURNITURE.desk
  return (
    <group position={[x, 0, z]}>
      <Block size={[width, 0.12, depth]} position={[0, 0.95, 0]} color="#a0703f" />
      <Block size={[0.12, 0.9, depth - 0.1]} position={[-width / 2 + 0.1, 0.45, 0]} color="#8a5e33" />
      <Block size={[0.12, 0.9, depth - 0.1]} position={[width / 2 - 0.1, 0.45, 0]} color="#8a5e33" />
      <Block size={[1.1, 0.7, 0.08]} position={[0, 1.5, -0.25]} color="#1b1d2a" />
      <Block size={[0.95, 0.55, 0.02]} position={[0, 1.5, -0.2]} color="#3ddc97" castShadow={false} />
      <Block size={[0.12, 0.3, 0.12]} position={[0, 1.1, -0.3]} color="#1b1d2a" />
      <Block size={[0.7, 0.04, 0.25]} position={[0, 1.03, 0.15]} color="#2b2e3f" />
      {/* Chair, pulled out so Raul can sit */}
      <Block size={[0.6, 0.1, 0.6]} position={[0, 0.45, 0.95]} color="#2f6fd6" />
      <Block size={[0.6, 0.7, 0.1]} position={[0, 0.8, 1.25]} color="#2f6fd6" />
      <Block size={[0.08, 0.45, 0.08]} position={[0, 0.22, 0.95]} color="#1b1d2a" />
    </group>
  )
}

function Bookshelf() {
  const { x, z, width, depth } = FURNITURE.bookshelf
  const colors = ['#e8b04a', '#d1495b', '#3ddc97', '#4aa3e8', '#9b6bd6']
  return (
    <group position={[x, 0, z]}>
      <Block size={[width, 2.2, depth]} position={[0, 0.75, 0]} color="#6b4423" />
      {[0.55, 1.2, 1.85].map((y) =>
        colors.map((color, i) => (
          <Block key={`${y}-${i}`} size={[0.22, 0.45, 0.4]} position={[-0.6 + i * 0.3, y, 0.12]} color={color} />
        )),
      )}
    </group>
  )
}

function Bed() {
  const { x, z, width, depth } = FURNITURE.bed
  return (
    <group position={[x, 0, z]}>
      <Block size={[width, 0.45, depth]} position={[0, 0.23, 0]} color="#5a3a22" />
      <Block size={[width - 0.1, 0.2, depth - 0.1]} position={[0, 0.55, 0]} color="#e9e4f0" />
      <Block size={[width - 0.1, 0.22, 1.5]} position={[0, 0.6, 0.5]} color="#4aa3e8" />
      <Block size={[1, 0.18, 0.5]} position={[0, 0.72, -0.9]} color="#ffffff" />
      <Block size={[width, 0.9, 0.15]} position={[0, 0.7, -depth / 2]} color="#5a3a22" />
    </group>
  )
}

function KitchenTable() {
  const { x, z, width, depth } = FURNITURE.table
  return (
    <group position={[x, 0, z]}>
      <Block size={[width, 0.1, depth]} position={[0, 0.85, 0]} color="#c08a54" />
      {[
        [-0.7, -0.5],
        [0.7, -0.5],
        [-0.7, 0.5],
        [0.7, 0.5],
      ].map(([lx = 0, lz = 0]) => (
        <Block key={`${lx}${lz}`} size={[0.1, 0.85, 0.1]} position={[lx, 0.42, lz]} color="#8a5e33" />
      ))}
      <Block size={[0.4, 0.06, 0.4]} position={[0, 0.93, -0.25]} color="#ffffff" />
      <Block size={[0.2, 0.14, 0.2]} position={[0, 1, -0.25]} color="#d1495b" />
      {/* Chair on the near side */}
      <Block size={[0.55, 0.1, 0.55]} position={[0, 0.45, -0.95]} color="#8a5e33" />
      <Block size={[0.55, 0.7, 0.1]} position={[0, 0.8, -1.2]} color="#8a5e33" />
    </group>
  )
}
