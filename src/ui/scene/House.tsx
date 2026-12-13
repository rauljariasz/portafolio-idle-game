import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Shape, type Group, type Material, type Mesh } from 'three'
import { FURNITURE, HOUSE, WALL_BOXES } from '../../world/layout'
import type { Box } from '../../world/movement'
import { Block } from './Block'
import type { UpgradeId } from '../../domain/types'
import type { PlayerTracker } from './Player'

const WALL_COLOR = '#e8dcc4'
const FRONT_WALL_MIN_Z = HOUSE.depth / 2 - HOUSE.wallThickness

/** House with furniture. Roof and front walls fade out while Raul is inside (cutaway view). */
export function House({ tracker, upgrades }: { tracker: PlayerTracker; upgrades: readonly UpgradeId[] }) {
  const has = (id: UpgradeId) => upgrades.includes(id)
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

      <Desk keyboard={has('mechanical-keyboard')} chair={has('ergonomic-chair')} secondMonitor={has('second-monitor')} />
      <Bookshelf laptop={has('online-courses')} />
      <Bed />
      <KitchenTable coffee={has('coffee-machine')} mealPrep={has('meal-prep')} />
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

const ROOF = {
  overhang: 0.6,
  height: 2.2,
  thickness: 0.18,
  color: '#b0413e',
  tileColor: '#963532',
  ridgeColor: '#7a2a28',
  gableColor: '#e8dcc4',
} as const

/**
 * Gable roof: two sloped panels meeting at a ridge along X, triangular gables closing the ends.
 * Tile rows are thin strips on each slope so the roof reads as a roof from a high camera.
 */
function Roof() {
  const halfDepth = HOUSE.depth / 2 + ROOF.overhang
  const slopeLength = Math.hypot(halfDepth, ROOF.height)
  const slopeAngle = Math.atan2(ROOF.height, halfDepth)
  const length = HOUSE.width + ROOF.overhang * 2
  const tileRows = 6

  const gable = useMemo(() => {
    const shape = new Shape()
    shape.moveTo(-HOUSE.depth / 2, 0)
    shape.lineTo(HOUSE.depth / 2, 0)
    shape.lineTo(0, ROOF.height * (HOUSE.depth / 2) / halfDepth)
    shape.closePath()
    return shape
  }, [halfDepth])

  return (
    <group position={[0, HOUSE.wallHeight, 0]}>
      {[1, -1].map((side) => (
        // side = 1 is the south slope (facing the camera), -1 the north slope.
        <group key={side} position={[0, ROOF.height / 2, (side * halfDepth) / 2]} rotation={[side * slopeAngle, 0, 0]}>
          <Block size={[length, ROOF.thickness, slopeLength]} color={ROOF.color} />
          {Array.from({ length: tileRows }, (_, i) => (
            <Block
              key={i}
              size={[length, 0.06, 0.12]}
              position={[0, ROOF.thickness / 2 + 0.02, -slopeLength / 2 + ((i + 0.5) * slopeLength) / tileRows]}
              color={ROOF.tileColor}
              castShadow={false}
            />
          ))}
        </group>
      ))}
      <Block size={[length + 0.1, 0.25, 0.4]} position={[0, ROOF.height + 0.05, 0]} color={ROOF.ridgeColor} />
      {[1, -1].map((side) => (
        <mesh
          key={`gable${side}`}
          // The extrusion grows toward +x, so each gable starts at the inner face of its wall.
          position={[side === 1 ? HOUSE.width / 2 - HOUSE.wallThickness : -HOUSE.width / 2, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          castShadow
        >
          <extrudeGeometry args={[gable, { depth: HOUSE.wallThickness, bevelEnabled: false }]} />
          <meshLambertMaterial color={ROOF.gableColor} flatShading />
        </mesh>
      ))}
      <Block size={[0.6, 1.6, 0.6]} position={[2.6, 1.3, -1.6]} color="#7a7a85" />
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

function Desk({ keyboard, chair, secondMonitor }: { keyboard: boolean; chair: boolean; secondMonitor: boolean }) {
  const { x, z, width, depth } = FURNITURE.desk
  const chairColor = chair ? '#1b1d2a' : '#2f6fd6'
  return (
    <group position={[x, 0, z]}>
      <Block size={[width, 0.12, depth]} position={[0, 0.95, 0]} color="#a0703f" />
      <Block size={[0.12, 0.9, depth - 0.1]} position={[-width / 2 + 0.1, 0.45, 0]} color="#8a5e33" />
      <Block size={[0.12, 0.9, depth - 0.1]} position={[width / 2 - 0.1, 0.45, 0]} color="#8a5e33" />
      <Block size={[1.1, 0.7, 0.08]} position={[0, 1.5, -0.25]} color="#1b1d2a" />
      <Block size={[0.95, 0.55, 0.02]} position={[0, 1.5, -0.2]} color="#3ddc97" castShadow={false} />
      <Block size={[0.12, 0.3, 0.12]} position={[0, 1.1, -0.3]} color="#1b1d2a" />
      <Block size={[0.7, 0.05, 0.25]} position={[0, 1.03, 0.15]} color={keyboard ? '#e8b04a' : '#2b2e3f'} />
      {secondMonitor && (
        <group position={[0.75, 0, 0]} rotation={[0, -0.35, 0]}>
          <Block size={[0.8, 0.55, 0.08]} position={[0, 1.45, -0.2]} color="#1b1d2a" />
          <Block size={[0.68, 0.43, 0.02]} position={[0, 1.45, -0.15]} color="#4aa3e8" castShadow={false} />
          <Block size={[0.1, 0.25, 0.1]} position={[0, 1.1, -0.25]} color="#1b1d2a" />
        </group>
      )}
      {/* Chair, pulled out so Raul can sit */}
      <Block size={[0.6, 0.1, 0.6]} position={[0, 0.45, 0.95]} color={chairColor} />
      <Block size={[0.6, chair ? 1 : 0.7, 0.1]} position={[0, chair ? 0.95 : 0.8, 1.25]} color={chairColor} />
      <Block size={[0.08, 0.45, 0.08]} position={[0, 0.22, 0.95]} color="#1b1d2a" />
    </group>
  )
}

function Bookshelf({ laptop }: { laptop: boolean }) {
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
      {laptop && (
        <group position={[0, 2.2, 0]}>
          <Block size={[0.7, 0.05, 0.45]} position={[0, 0.03, 0]} color="#9a9aa8" />
          <Block size={[0.7, 0.45, 0.04]} position={[0, 0.25, -0.2]} color="#9a9aa8" />
          <Block size={[0.6, 0.36, 0.02]} position={[0, 0.25, -0.17]} color="#3ddc97" castShadow={false} />
        </group>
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

function KitchenTable({ coffee, mealPrep }: { coffee: boolean; mealPrep: boolean }) {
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
      {coffee && (
        <group position={[0.55, 0.9, 0.25]}>
          <Block size={[0.3, 0.45, 0.3]} position={[0, 0.22, 0]} color="#1b1d2a" />
          <Block size={[0.12, 0.12, 0.12]} position={[0, 0.07, 0.18]} color="#ffffff" />
        </group>
      )}
      {mealPrep &&
        [-0.55, -0.25].map((mx) => (
          <Block key={mx} size={[0.25, 0.15, 0.25]} position={[mx, 0.98, 0.3]} color="#3ddc97" />
        ))}
      {/* Chair on the near side */}
      <Block size={[0.55, 0.1, 0.55]} position={[0, 0.45, -0.95]} color="#8a5e33" />
      <Block size={[0.55, 0.7, 0.1]} position={[0, 0.8, -1.2]} color="#8a5e33" />
      {/* Chair on the far side, used by the family */}
      <Block size={[0.55, 0.1, 0.55]} position={[0, 0.45, 1.05]} color="#8a5e33" />
      <Block size={[0.55, 0.7, 0.1]} position={[0, 0.8, 1.3]} color="#8a5e33" />
    </group>
  )
}
