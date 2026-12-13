import type { ThreeElements } from '@react-three/fiber'
import { createContext, useContext, useMemo } from 'react'
import { BoxGeometry, MeshLambertMaterial } from 'three'

type BlockProps = ThreeElements['mesh'] & { size: [number, number, number]; color: string }

/**
 * Blocks share geometry and material by size and color, so a house full of furniture costs a
 * handful of GPU resources. Inside an `OwnMaterials` provider each block gets its own material
 * instead: needed for parts whose opacity is animated (the cutaway roof and front walls).
 */
export const OwnMaterials = createContext(false)

const geometries = new Map<string, BoxGeometry>()
const materials = new Map<string, MeshLambertMaterial>()

function sharedGeometry([x, y, z]: [number, number, number]): BoxGeometry {
  const key = `${x}|${y}|${z}`
  let geometry = geometries.get(key)
  if (!geometry) {
    geometry = new BoxGeometry(x, y, z)
    geometries.set(key, geometry)
  }
  return geometry
}

function sharedMaterial(color: string): MeshLambertMaterial {
  let material = materials.get(color)
  if (!material) {
    material = new MeshLambertMaterial({ color, flatShading: true })
    materials.set(color, material)
  }
  return material
}

/** A flat-shaded box: the basic building block of every low-poly model. */
export function Block({ size, color, ...props }: BlockProps) {
  const own = useContext(OwnMaterials)
  const [x, y, z] = size
  const geometry = useMemo(() => sharedGeometry([x, y, z]), [x, y, z])
  const material = useMemo(() => (own ? new MeshLambertMaterial({ color, flatShading: true }) : sharedMaterial(color)), [own, color])
  // dispose={null}: shared resources must survive this block unmounting.
  return <mesh castShadow receiveShadow geometry={geometry} material={material} dispose={null} {...props} />
}
