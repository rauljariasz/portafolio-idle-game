import { useMemo } from 'react'
import { CanvasTexture, NearestFilter, RepeatWrapping, SRGBColorSpace } from 'three'
import type { Box } from '../../../world/movement'
import { Block } from '../Block'

/** Inner faces of the outer walls and both faces of the interior walls. */
export const FACE = {
  back: -5.2,
  front: 5.2,
  left: -7.7,
  right: 7.7,
  /** Interior wall at z = -0.7: north face (bedroom/kids side) and south face (kitchen/office side). */
  midNorth: -0.8,
  midSouth: -0.6,
  /** Interior walls at x = ±2: room side faces. */
  westRoomSide: -2.1,
  eastRoomSide: 2.1,
} as const

export const FLOOR_Y = 0.1

/**
 * Pixel-art pattern texture: one texel per tile, nearest filtering, repeated over the surface.
 * `pattern` is a grid of palette indexes, e.g. a 2x2 checkerboard.
 */
function usePatternTexture(palette: readonly string[], pattern: readonly (readonly number[])[], repeat: [number, number]) {
  const key = `${palette.join()}|${pattern.map((r) => r.join('')).join('/')}|${repeat.join()}`
  return useMemo(() => {
    const rows = pattern.length
    const cols = pattern[0]?.length ?? 1
    const canvas = document.createElement('canvas')
    canvas.width = cols
    canvas.height = rows
    const ctx = canvas.getContext('2d')
    pattern.forEach((row, y) =>
      row.forEach((value, x) => {
        if (!ctx) return
        ctx.fillStyle = palette[value] ?? '#ff00ff'
        ctx.fillRect(x, y, 1, 1)
      }),
    )
    const texture = new CanvasTexture(canvas)
    texture.magFilter = NearestFilter
    texture.minFilter = NearestFilter
    texture.wrapS = RepeatWrapping
    texture.wrapT = RepeatWrapping
    texture.colorSpace = SRGBColorSpace
    texture.repeat.set(repeat[0], repeat[1])
    return texture
    // `key` captures every input, so the texture is rebuilt only when one of them changes.
  }, [key])
}

/** Floor of a room: a thin slab with a pixel pattern (planks, tiles...). `tile` is the pattern size in meters. */
export function PatternFloor({
  area,
  palette,
  pattern,
  tile,
  y = FLOOR_Y - 0.05,
}: {
  area: Box
  palette: readonly string[]
  pattern: readonly (readonly number[])[]
  tile: number
  y?: number
}) {
  const width = area.maxX - area.minX
  const depth = area.maxZ - area.minZ
  const cols = pattern[0]?.length ?? 1
  const rows = pattern.length
  const texture = usePatternTexture(palette, pattern, [width / (tile * cols), depth / (tile * rows)])
  return (
    <mesh position={[(area.minX + area.maxX) / 2, y, (area.minZ + area.maxZ) / 2]} receiveShadow>
      <boxGeometry args={[width, 0.1, depth]} />
      <meshLambertMaterial map={texture} />
    </mesh>
  )
}

export const PLANKS = {
  pattern: [
    [0, 0, 0, 1],
    [0, 0, 0, 1],
    [2, 0, 0, 0],
    [2, 0, 0, 0],
  ],
}

export const CHECKER = {
  pattern: [
    [0, 1],
    [1, 0],
  ],
}

/** Flat rug lying on the floor. */
export function Rug({ x, z, width, depth, color, border }: { x: number; z: number; width: number; depth: number; color: string; border?: string }) {
  return (
    <group position={[x, FLOOR_Y + 0.01, z]}>
      {border && <Block size={[width, 0.02, depth]} color={border} castShadow={false} />}
      <Block size={border ? [width - 0.2, 0.03, depth - 0.2] : [width, 0.02, depth]} color={color} castShadow={false} />
    </group>
  )
}

export function Plant({ x, z, scale = 1 }: { x: number; z: number; scale?: number }) {
  return (
    <group position={[x, FLOOR_Y, z]} scale={scale}>
      <Block size={[0.36, 0.35, 0.36]} position={[0, 0.18, 0]} color="#b4532a" />
      <Block size={[0.5, 0.45, 0.5]} position={[0, 0.6, 0]} color="#3f8f3a" />
      <Block size={[0.3, 0.35, 0.3]} position={[0.08, 0.95, -0.05]} color="#4fa846" />
    </group>
  )
}

/**
 * A framed picture or poster hanging on a wall. `facing` is the direction the picture faces
 * (into the room): 'south' for the back wall, 'east' for a left wall, 'west' for a right wall.
 */
export function Picture({
  at,
  y = 1.7,
  size,
  frame,
  colors,
  facing,
}: {
  at: [number, number]
  y?: number
  size: [number, number]
  frame: string
  colors: readonly string[]
  facing: 'south' | 'north' | 'east' | 'west'
}) {
  const rotation = { south: 0, north: Math.PI, east: Math.PI / 2, west: -Math.PI / 2 }[facing]
  const [w, h] = size
  const stripe = (h - 0.1) / colors.length
  return (
    <group position={[at[0], y, at[1]]} rotation={[0, rotation, 0]}>
      <Block size={[w, h, 0.04]} color={frame} castShadow={false} />
      {colors.map((color, i) => (
        <Block
          key={i}
          size={[w - 0.1, stripe, 0.02]}
          position={[0, -h / 2 + 0.05 + stripe * (i + 0.5), 0.025]}
          color={color}
          castShadow={false}
        />
      ))}
    </group>
  )
}

/** A wooden chair. `yaw` turns the seat; the backrest is behind whoever sits facing +z. */
export function Chair({ x, z, yaw, color = '#8a5e33' }: { x: number; z: number; yaw: number; color?: string }) {
  return (
    <group position={[x, 0, z]} rotation={[0, yaw, 0]}>
      <Block size={[0.5, 0.08, 0.5]} position={[0, 0.45, 0]} color={color} />
      <Block size={[0.5, 0.6, 0.08]} position={[0, 0.75, -0.22]} color={color} />
      {[-0.2, 0.2].map((lx) =>
        [-0.2, 0.2].map((lz) => <Block key={`${lx}${lz}`} size={[0.06, 0.42, 0.06]} position={[lx, 0.21, lz]} color="#6b4423" />),
      )}
    </group>
  )
}

/**
 * Window on an outer wall: glass seen from outside plus a frame and sill seen from inside.
 * `side` is the wall it sits on.
 */
export function WallWindow({ side, along, width = 1.4, curtains }: { side: 'back' | 'left' | 'right'; along: number; width?: number; curtains?: string }) {
  const glass = '#9fd8ff'
  const frame = '#f4efe4'
  const rotation = side === 'back' ? 0 : side === 'left' ? Math.PI / 2 : -Math.PI / 2
  const position: [number, number, number] =
    side === 'back' ? [along, 1.65, FACE.back] : side === 'left' ? [FACE.left, 1.65, along] : [FACE.right, 1.65, along]
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Glass through the wall so it reads from both sides. */}
      <Block size={[width, 0.9, 0.34]} position={[0, 0, -0.16]} color={glass} castShadow={false} />
      <Block size={[width + 0.16, 0.08, 0.06]} position={[0, 0.49, 0.03]} color={frame} castShadow={false} />
      <Block size={[width + 0.24, 0.08, 0.16]} position={[0, -0.49, 0.06]} color={frame} castShadow={false} />
      <Block size={[0.06, 0.9, 0.06]} position={[0, 0, 0.03]} color={frame} castShadow={false} />
      {curtains && (
        <>
          <Block size={[0.3, 1.2, 0.06]} position={[-width / 2 - 0.1, -0.05, 0.1]} color={curtains} castShadow={false} />
          <Block size={[0.3, 1.2, 0.06]} position={[width / 2 + 0.1, -0.05, 0.1]} color={curtains} castShadow={false} />
          <Block size={[width + 0.8, 0.06, 0.06]} position={[0, 0.62, 0.1]} color="#6b4423" castShadow={false} />
        </>
      )}
    </group>
  )
}

/** Paint or tiles on a wall face, so each room has its own wall color. */
export function WallPaint({ from, to, color, height, facing }: { from: [number, number]; to: [number, number]; color: string; height: number; facing: 'x' | 'z' }) {
  const length = facing === 'z' ? Math.abs(to[0] - from[0]) : Math.abs(to[1] - from[1])
  return (
    <Block
      size={facing === 'z' ? [length, height, 0.02] : [0.02, height, length]}
      position={[(from[0] + to[0]) / 2, FLOOR_Y + height / 2, (from[1] + to[1]) / 2]}
      color={color}
      castShadow={false}
    />
  )
}
