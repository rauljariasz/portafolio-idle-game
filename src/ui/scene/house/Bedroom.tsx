import { FURNITURE } from '../../../world/layout'
import { Block } from '../Block'
import { FACE, FLOOR_Y, Picture, Plant, Rug } from './parts'

const WOOD = '#7a4e2d'
const WOOD_LIGHT = '#8a5e33'

/** Master bedroom: double bed with a teal blanket, nightstands with lamps, wardrobe, dresser and mirror. */
export function Bedroom() {
  const { bed, nightstandLeft, nightstandRight, wardrobe, dresser } = FURNITURE
  return (
    <group>
      <Rug x={bed.x} z={-2.9} width={3} depth={1.8} color="#e8d9b8" border="#c9a86b" />

      <group position={[bed.x, FLOOR_Y, bed.z]}>
        <Block size={[bed.width, 0.3, bed.depth]} position={[0, 0.2, 0]} color={WOOD} />
        <Block size={[bed.width - 0.1, 0.18, bed.depth - 0.1]} position={[0, 0.44, 0]} color="#f4efe4" />
        <Block size={[bed.width, 0.12, 1.55]} position={[0, 0.56, 0.4]} color="#2f8f8a" />
        <Block size={[bed.width + 0.01, 0.13, 0.22]} position={[0, 0.57, -0.4]} color="#ece6d6" />
        {[-0.45, 0.45].map((x) => (
          <Block key={x} size={[0.7, 0.14, 0.38]} position={[x, 0.6, -0.85]} color="#ffffff" />
        ))}
        <Block size={[bed.width + 0.1, 1.05, 0.12]} position={[0, 0.55, -bed.depth / 2 - 0.02]} color="#6b4423" />
      </group>

      {[nightstandLeft, nightstandRight].map((n) => (
        <group key={n.x} position={[n.x, FLOOR_Y, n.z]}>
          <Block size={[n.width, 0.55, n.depth]} position={[0, 0.28, 0]} color={WOOD_LIGHT} />
          <Block size={[n.width - 0.12, 0.04, 0.02]} position={[0, 0.3, n.depth / 2 + 0.01]} color="#5a3a22" />
          <Block size={[0.12, 0.25, 0.12]} position={[0, 0.68, 0]} color="#e8b04a" />
          <Block size={[0.32, 0.22, 0.32]} position={[0, 0.9, 0]} color="#fbe7b5" />
        </group>
      ))}

      {/* Wardrobe against the left wall, doors facing the room. */}
      <group position={[wardrobe.x, FLOOR_Y, wardrobe.z]}>
        <Block size={[wardrobe.width, 2.1, wardrobe.depth]} position={[0, 1.05, 0]} color={WOOD} />
        <Block size={[0.02, 1.95, 0.03]} position={[wardrobe.width / 2 + 0.01, 1.05, 0]} color="#5a3a22" />
        {[-0.12, 0.12].map((z) => (
          <Block key={z} size={[0.04, 0.2, 0.04]} position={[wardrobe.width / 2 + 0.02, 1.1, z]} color="#e8b04a" />
        ))}
      </group>

      {/* Dresser against the hall wall, with a standing mirror on top. */}
      <group position={[dresser.x, FLOOR_Y, dresser.z]}>
        <Block size={[dresser.width, 0.85, dresser.depth]} position={[0, 0.43, 0]} color={WOOD_LIGHT} />
        {[0.25, 0.55].map((y) => (
          <Block key={y} size={[0.02, 0.04, dresser.depth - 0.15]} position={[-dresser.width / 2 - 0.01, y, 0]} color="#5a3a22" />
        ))}
        <Block size={[0.06, 0.75, 0.6]} position={[0.1, 1.25, 0]} color="#6b4423" />
        <Block size={[0.02, 0.62, 0.48]} position={[0.06, 1.25, 0]} color="#bfe3f2" castShadow={false} />
        <Block size={[0.15, 0.12, 0.15]} position={[-0.05, 0.92, 0.3]} color="#d1495b" />
      </group>

      <Plant x={-7.25} z={-4.85} />
      <Picture at={[bed.x, FACE.back + 0.03]} y={1.95} size={[1.3, 0.55]} frame="#6b4423" colors={['#5a9a4c', '#9ad7f5']} facing="south" />
      <Picture at={[FACE.left + 0.03, -4.3]} size={[0.6, 0.7]} frame="#e8b04a" colors={['#d1495b', '#f2c84b', '#9ad7f5']} facing="east" />
    </group>
  )
}
