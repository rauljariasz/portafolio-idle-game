/**
 * Indoor path finding around furniture: a coarse grid over the house, with one distance field per
 * target (computed on first use and cached). Walkers follow the field and cut corners when they can
 * see further along it, so they move in straight lines where possible.
 */
import { COLLIDERS, HOUSE_INTERIOR } from './layout'
import { collides, type Box, type Vec2 } from './movement'

const CELL = 0.2
const AREA: Box = HOUSE_INTERIOR
const COLS = Math.round((AREA.maxX - AREA.minX) / CELL)
const ROWS = Math.round((AREA.maxZ - AREA.minZ) / CELL)
const LOOKAHEAD = 60
const UNREACHABLE = -1
const MAX_CACHED_FIELDS = 64

let freeCells: Uint8Array | null = null
const fields = new Map<number, Int32Array>()
let fieldsRadius = 0

const index = (col: number, row: number) => row * COLS + col
const center = (i: number): Vec2 => ({ x: AREA.minX + ((i % COLS) + 0.5) * CELL, z: AREA.minZ + (Math.floor(i / COLS) + 0.5) * CELL })

function cellOf(p: Vec2): number {
  const col = Math.min(COLS - 1, Math.max(0, Math.floor((p.x - AREA.minX) / CELL)))
  const row = Math.min(ROWS - 1, Math.max(0, Math.floor((p.z - AREA.minZ) / CELL)))
  return index(col, row)
}

function free(radius: number): Uint8Array {
  if (freeCells && fieldsRadius === radius) return freeCells
  freeCells = new Uint8Array(COLS * ROWS)
  for (let i = 0; i < freeCells.length; i++) freeCells[i] = collides(center(i), COLLIDERS, radius) ? 0 : 1
  fields.clear()
  fieldsRadius = radius
  return freeCells
}

/** Neighbor cells; diagonals only when both sides are free, so paths never clip a corner. */
function neighbors(i: number, open: Uint8Array): number[] {
  const col = i % COLS
  const row = Math.floor(i / COLS)
  const result: number[] = []
  for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
    const c = col + dc
    const r = row + dr
    if (c < 0 || r < 0 || c >= COLS || r >= ROWS) continue
    const n = index(c, r)
    if (!open[n]) continue
    if (dc !== 0 && dr !== 0 && (!open[index(col + dc, row)] || !open[index(col, row + dr)])) continue
    result.push(n)
  }
  return result
}

/** Breadth-first steps from every free cell to `target`. */
function fieldFor(target: number, open: Uint8Array): Int32Array {
  const cached = fields.get(target)
  if (cached) return cached
  const distance = new Int32Array(COLS * ROWS).fill(UNREACHABLE)
  distance[target] = 0
  const queue = [target]
  for (let head = 0; head < queue.length; head++) {
    const current = queue[head]!
    for (const n of neighbors(current, open)) {
      if (distance[n] !== UNREACHABLE) continue
      distance[n] = distance[current]! + 1
      queue.push(n)
    }
  }
  if (fields.size >= MAX_CACHED_FIELDS) fields.delete(fields.keys().next().value!)
  fields.set(target, distance)
  return distance
}

/** True when a walker of `radius` can go straight from `a` to `b`. */
export function clearPath(a: Vec2, b: Vec2, radius: number): boolean {
  const length = Math.hypot(b.x - a.x, b.z - a.z)
  const steps = Math.max(1, Math.ceil(length / 0.1))
  for (let s = 1; s <= steps; s++) {
    const t = s / steps
    if (collides({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t }, COLLIDERS, radius)) return false
  }
  return true
}

/** Next point to head for to reach `target` around furniture and walls inside the house. */
export function detour(from: Vec2, target: Vec2, radius: number): Vec2 {
  const open = free(radius)
  const field = fieldFor(cellOf(target), open)
  let current = cellOf(from)
  if (field[current] === UNREACHABLE) {
    // Standing next to furniture: start from the closest reachable neighbor cell instead.
    const around = [...neighbors(current, open)].filter((n) => field[n] !== UNREACHABLE)
    if (around.length === 0) return target
    current = around.reduce((best, n) => (field[n]! < field[best]! ? n : best))
    return center(current)
  }
  let best = center(current)
  for (let step = 0; step < LOOKAHEAD && field[current]! > 0; step++) {
    const next = neighbors(current, open).reduce((a, n) => (field[n] !== UNREACHABLE && field[n]! < field[a]! ? n : a), current)
    if (next === current) break
    current = next
    const point = field[current] === 0 ? target : center(current)
    if (!clearPath(from, point, radius)) break
    best = point
  }
  return best
}
