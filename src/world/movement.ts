/** Pure 2D (x/z ground plane) movement with axis-separated collision resolution. */
export interface Vec2 {
  x: number
  z: number
}

export interface Box {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

export function box(centerX: number, centerZ: number, width: number, depth: number): Box {
  return { minX: centerX - width / 2, maxX: centerX + width / 2, minZ: centerZ - depth / 2, maxZ: centerZ + depth / 2 }
}

/** True when a circle of `radius` at `point` overlaps any box. */
export function collides(point: Vec2, boxes: readonly Box[], radius: number): boolean {
  return boxes.some((b) => {
    const nearestX = Math.max(b.minX, Math.min(point.x, b.maxX))
    const nearestZ = Math.max(b.minZ, Math.min(point.z, b.maxZ))
    return (point.x - nearestX) ** 2 + (point.z - nearestZ) ** 2 < radius ** 2
  })
}

/**
 * Applies `delta` to `from`, resolving each axis separately so the player slides along walls
 * instead of sticking to them. The result is clamped to `bounds`.
 */
export function moveWithCollisions(from: Vec2, delta: Vec2, boxes: readonly Box[], bounds: Box, radius: number): Vec2 {
  let { x, z } = from
  const tryX = clamp(x + delta.x, bounds.minX + radius, bounds.maxX - radius)
  if (!collides({ x: tryX, z }, boxes, radius)) x = tryX
  const tryZ = clamp(z + delta.z, bounds.minZ + radius, bounds.maxZ - radius)
  if (!collides({ x, z: tryZ }, boxes, radius)) z = tryZ
  return { x, z }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}
