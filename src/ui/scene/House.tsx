import { useFrame } from '@react-three/fiber'
import { frameDelta } from './frame'
import { useMemo, useRef } from 'react'
import { MathUtils, Shape, type Group, type Material, type Mesh } from 'three'
import type { UpgradeId } from '../../domain/types'
import { DOORWAYS, HOUSE, INNER_WALL_BOXES, ROOMS, WALL_BOXES } from '../../world/layout'
import type { Box, Vec2 } from '../../world/movement'
import { CLOSED_DOOR, doorPush, stepDoor } from '../../world/door'
import { Block, OwnMaterials } from './Block'
import { StaticMerge } from './StaticMerge'
import { Bathroom } from './house/Bathroom'
import { Bedroom } from './house/Bedroom'
import { Hall } from './house/Hall'
import { KidsRoom } from './house/KidsRoom'
import { Kitchen } from './house/Kitchen'
import { Office } from './house/Office'
import { CHECKER, FACE, PLANKS, PatternFloor, WallPaint, WallWindow } from './house/parts'
import type { PlayerTracker } from './Player'

const WALL_COLOR = '#e8dcc4'
const INNER_WALL_COLOR = '#f1e8d6'
const INNER_WALL_CAP = '#cdb894'
const DOOR_FRAME = '#8a5e33'
const FRONT_WALL_MIN_Z = HOUSE.depth / 2 - HOUSE.wallThickness
const PAINT_HEIGHT = HOUSE.wallHeight - 0.2

/** Six-room dollhouse. Roof and front walls fade out while Raul is inside (cutaway view). */
export function House({ tracker, upgrades, people }: { tracker: PlayerTracker; upgrades: readonly UpgradeId[]; people: { current: readonly Vec2[] } }) {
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
      {/* Everything static, merged; rebuilt when an upgrade changes the furniture. */}
      <StaticMerge key={upgrades.join()}>
        <Floors />
        <RoomPaint />
        {otherWalls.map((b, i) => (
          <Wall key={i} box={b} height={HOUSE.wallHeight} color={WALL_COLOR} />
        ))}
        {INNER_WALL_BOXES.map((b, i) => (
          <InnerWall key={i} box={b} />
        ))}
        <DoorFrames />
        <WallWindow side="back" along={-5} curtains="#2f8f8a" />
        <WallWindow side="back" along={6.2} width={1.2} curtains="#f2c84b" />
        <WallWindow side="back" along={0.9} width={0.6} />
        <WallWindow side="left" along={3.9} width={1.2} />
        <WallWindow side="left" along={-3.8} width={1} />
        <WallWindow side="right" along={3.3} width={1.2} />
        <WallWindow side="right" along={-3.2} width={1} />

        <Bedroom />
        <Bathroom />
        <KidsRoom />
        <Kitchen coffee={has('coffee-machine')} mealPrep={has('meal-prep')} />
        <Hall />
        <Office keyboard={has('mechanical-keyboard')} chair={has('ergonomic-chair')} secondMonitor={has('second-monitor')} laptop={has('online-courses')} />
      </StaticMerge>

      <OwnMaterials.Provider value={true}>
        <group ref={occluders}>
          {frontWalls.map((b, i) => (
            <Wall key={i} box={b} height={HOUSE.wallHeight} color={WALL_COLOR} />
          ))}
          {/* Wall above the door */}
          <Block size={[HOUSE.doorWidth, 0.7, HOUSE.wallThickness]} position={[0, HOUSE.wallHeight - 0.35, HOUSE.depth / 2 - HOUSE.wallThickness / 2]} color={WALL_COLOR} />
          <Roof />
        </group>
      </OwnMaterials.Provider>
      <OwnMaterials.Provider value={true}>
        <FrontDoor tracker={tracker} people={people} />
      </OwnMaterials.Provider>
    </group>
  )
}

function Floors() {
  const wood = ['#b98656', '#a3734a', '#ad7c50']
  return (
    <group>
      {/* Base slab under the walls */}
      <Block size={[HOUSE.width, 0.08, HOUSE.depth]} position={[0, 0.03, 0]} color="#7a5638" castShadow={false} />
      <PatternFloor area={ROOMS.bedroom} palette={wood} pattern={PLANKS.pattern} tile={0.3} />
      <PatternFloor area={ROOMS.bath} palette={['#f4f7f8', '#a9d4e6']} pattern={CHECKER.pattern} tile={0.45} />
      <PatternFloor area={ROOMS.kids} palette={['#d6a670', '#c0905d', '#cb9b66']} pattern={PLANKS.pattern} tile={0.3} />
      <PatternFloor area={ROOMS.kitchen} palette={['#efe2c4', '#d4c095']} pattern={CHECKER.pattern} tile={0.5} />
      <PatternFloor area={ROOMS.hall} palette={['#a8714a', '#8f5f3c', '#9c6843']} pattern={PLANKS.pattern} tile={0.3} />
      <PatternFloor area={ROOMS.office} palette={['#9a6a45', '#82583a', '#8e6140']} pattern={PLANKS.pattern} tile={0.3} />
    </group>
  )
}

/** Each room gets its own wall color on the outer walls it touches. */
function RoomPaint() {
  const inset = 0.012
  const back = FACE.back + inset
  const left = FACE.left + inset
  const right = FACE.right - inset
  return (
    <group>
      <WallPaint from={[FACE.left, back]} to={[FACE.westRoomSide, back]} color="#eadbc2" height={PAINT_HEIGHT} facing="z" />
      <WallPaint from={[left, FACE.back]} to={[left, FACE.midNorth]} color="#eadbc2" height={PAINT_HEIGHT} facing="x" />
      <WallPaint from={[-1.9, back]} to={[1.9, back]} color="#e3f1f6" height={PAINT_HEIGHT} facing="z" />
      <WallPaint from={[FACE.eastRoomSide, back]} to={[FACE.right, back]} color="#bfe0f2" height={PAINT_HEIGHT} facing="z" />
      <WallPaint from={[right, FACE.back]} to={[right, FACE.midNorth]} color="#bfe0f2" height={PAINT_HEIGHT} facing="x" />
      <WallPaint from={[left, FACE.midSouth]} to={[left, FACE.front]} color="#d3eae1" height={PAINT_HEIGHT} facing="x" />
      <WallPaint from={[right, FACE.midSouth]} to={[right, FACE.front]} color="#dcd6ec" height={PAINT_HEIGHT} facing="x" />
    </group>
  )
}

function Wall({ box, height, color }: { box: Box; height: number; color: string }) {
  const width = box.maxX - box.minX
  const depth = box.maxZ - box.minZ
  return <Block size={[width, height, depth]} position={[(box.minX + box.maxX) / 2, height / 2, (box.minZ + box.maxZ) / 2]} color={color} />
}

/** Low interior wall with a darker cap so the room outlines read from above. */
function InnerWall({ box }: { box: Box }) {
  const width = box.maxX - box.minX
  const depth = box.maxZ - box.minZ
  const h = HOUSE.innerWallHeight
  const x = (box.minX + box.maxX) / 2
  const z = (box.minZ + box.maxZ) / 2
  return (
    <group>
      <Block size={[width, h, depth]} position={[x, h / 2, z]} color={INNER_WALL_COLOR} />
      <Block size={[width + 0.02, 0.05, depth + 0.02]} position={[x, h + 0.025, z]} color={INNER_WALL_CAP} castShadow={false} />
    </group>
  )
}

/** Wooden posts on both sides of every inner doorway. */
function DoorFrames() {
  const inner = Object.entries(DOORWAYS).filter(([room]) => room !== 'outside')
  return (
    <group>
      {inner.map(([room, door]) => {
        const lateral = { x: door.normal.z, z: door.normal.x }
        return [-1, 1].map((side) => (
          <Block
            key={`${room}${side}`}
            size={[0.24, HOUSE.innerWallHeight + 0.1, 0.24]}
            position={[door.center.x + lateral.x * side * (door.width / 2 + 0.06), (HOUSE.innerWallHeight + 0.1) / 2, door.center.z + lateral.z * side * (door.width / 2 + 0.06)]}
            color={DOOR_FRAME}
          />
        ))
      })}
    </group>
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
      <Block size={[0.6, 1.6, 0.6]} position={[4.2, 1.3, -1.6]} color="#7a7a85" />
    </group>
  )
}

const DOOR_HEIGHT = 2.1
const DOOR_COLOR = '#7a4e2d'
const DOOR_PANEL = '#8f5f3a'

/** Below this swing the door counts as closed and can fade with the front walls. */
const DOOR_SHUT = 0.05

/**
 * Front door on a hinge at the left jamb. Raul and the family push it open as they walk through
 * (into the house from the porch, out from the hall) and a spring swings it shut behind them.
 * It stays solid while it swings, so the push is visible, and only fades with the cutaway once
 * it is shut with Raul inside.
 */
function FrontDoor({ tracker, people }: { tracker: PlayerTracker; people: { current: readonly Vec2[] } }) {
  const hinge = useRef<Group>(null)
  const door = useRef(CLOSED_DOOR)
  const opacity = useRef(1)
  const width = HOUSE.doorWidth - 0.04

  useFrame((_, rawDelta) => {
    const dt = frameDelta(rawDelta)
    const push = doorPush([tracker, ...people.current], door.current)
    door.current = stepDoor(door.current, push, dt)
    const group = hinge.current
    if (!group) return
    group.rotation.y = door.current.angle

    const target = tracker.inside && Math.abs(door.current.angle) < DOOR_SHUT ? 0 : 1
    if (opacity.current === target) return
    opacity.current = Math.abs(opacity.current - target) < 0.01 ? target : MathUtils.damp(opacity.current, target, 8, dt)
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

  return (
    <group ref={hinge} position={[-HOUSE.doorWidth / 2 + 0.02, 0, HOUSE.depth / 2 - HOUSE.wallThickness / 2]}>
      <group position={[width / 2, DOOR_HEIGHT / 2, 0]}>
        <Block size={[width, DOOR_HEIGHT, 0.08]} color={DOOR_COLOR} />
        {[-1, 1].map((face) => (
          <group key={face} position={[0, 0, face * 0.045]}>
            <Block size={[width - 0.3, 0.7, 0.02]} position={[0, 0.5, 0]} color={DOOR_PANEL} castShadow={false} />
            <Block size={[width - 0.3, 0.7, 0.02]} position={[0, -0.45, 0]} color={DOOR_PANEL} castShadow={false} />
            <Block size={[0.1, 0.1, 0.05]} position={[width / 2 - 0.15, -0.05, face * 0.02]} color="#e8b04a" castShadow={false} />
          </group>
        ))}
      </group>
    </group>
  )
}

