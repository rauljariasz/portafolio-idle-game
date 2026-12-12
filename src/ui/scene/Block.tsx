import type { ThreeElements } from '@react-three/fiber'

type BlockProps = ThreeElements['mesh'] & { size: [number, number, number]; color: string }

/** A flat-shaded box: the basic building block of every low-poly model. */
export function Block({ size, color, ...props }: BlockProps) {
  return (
    <mesh castShadow receiveShadow {...props}>
      <boxGeometry args={size} />
      <meshLambertMaterial color={color} flatShading />
    </mesh>
  )
}
