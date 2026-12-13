import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Float32BufferAttribute, Matrix4, Mesh, MeshLambertMaterial, type BufferGeometry, type Group, type Material } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

/** One material for every plain colored block: the color travels in the vertices instead. */
const VERTEX_COLORED = new MeshLambertMaterial({ vertexColors: true, flatShading: true })

/** Plain Lambert blocks (no texture, opaque) can be baked into vertex colors and share one draw call. */
function isPlainColor(material: Material): material is MeshLambertMaterial {
  return material instanceof MeshLambertMaterial && !material.map && !material.transparent && !material.vertexColors
}

/**
 * Draws static children as one mesh per material instead of one mesh per block, which cuts the
 * draw calls of a furnished house from hundreds to a handful. Children stay mounted but hidden
 * (React still owns them); change `key` on this component to rebuild after the content changes.
 */
export function StaticMerge({ children }: { children: ReactNode }) {
  const source = useRef<Group>(null)
  const [merged, setMerged] = useState<Mesh[]>([])

  useLayoutEffect(() => {
    const group = source.current
    if (!group) return
    group.updateWorldMatrix(true, true)
    const toLocal = group.matrixWorld.clone().invert()
    const buckets = new Map<string, { material: Material; castShadow: boolean; geometries: BufferGeometry[] }>()
    group.traverse((object) => {
      const mesh = object as Mesh
      if (!mesh.isMesh || Array.isArray(mesh.material)) return
      const source = mesh.material as Material
      const plain = isPlainColor(source)
      const material = plain ? VERTEX_COLORED : source
      const key = `${material.uuid}|${mesh.castShadow}`
      // Mixed primitives (boxes are indexed, icosahedrons are not) only merge once all are non-indexed.
      const transformed = mesh.geometry.clone().applyMatrix4(new Matrix4().multiplyMatrices(toLocal, mesh.matrixWorld))
      const geometry = transformed.index ? transformed.toNonIndexed() : transformed
      if (geometry !== transformed) transformed.dispose()
      if (plain) {
        geometry.deleteAttribute('uv')
        const { r, g, b } = source.color
        const count = geometry.getAttribute('position').count
        geometry.setAttribute('color', new Float32BufferAttribute(Array.from({ length: count * 3 }, (_, i) => [r, g, b][i % 3] ?? 0), 3))
      }
      const bucket = buckets.get(key) ?? { material, castShadow: mesh.castShadow, geometries: [] }
      bucket.geometries.push(geometry)
      buckets.set(key, bucket)
    })
    const meshes: Mesh[] = []
    for (const { material, castShadow, geometries } of buckets.values()) {
      const geometry = mergeGeometries(geometries)
      geometries.forEach((g) => g.dispose())
      if (!geometry) continue
      const mesh = new Mesh(geometry, material)
      mesh.castShadow = castShadow
      mesh.receiveShadow = true
      meshes.push(mesh)
    }
    group.visible = false
    setMerged(meshes)
    return () => {
      meshes.forEach((m) => m.geometry.dispose())
      group.visible = true
    }
  }, [])

  return (
    <>
      <group ref={source}>{children}</group>
      {merged.map((mesh) => (
        <primitive key={mesh.uuid} object={mesh} dispose={null} />
      ))}
    </>
  )
}
