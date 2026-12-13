import { FURNITURE } from '../../../world/layout'
import { Block } from '../Block'
import { FACE, FLOOR_Y, Picture, Rug } from './parts'

/** Kids room: a bunk bed for the boys, a lilac bed for their sister, toys everywhere. */
export function KidsRoom() {
  const { bunkBed, kidBed, toyChest } = FURNITURE
  return (
    <group>
      <Rug x={5} z={-2.3} width={2.6} depth={1.8} color="#9ad7f5" border="#f2c84b" />
      {[
        [4.3, -2.8, '#d1495b'],
        [5.6, -1.8, '#3ddc97'],
        [5.9, -2.8, '#b58ae6'],
      ].map(([x, z, color]) => (
        <Block key={String(color)} size={[0.5, 0.035, 0.5]} position={[Number(x), FLOOR_Y + 0.03, Number(z)]} color={String(color)} castShadow={false} />
      ))}

      {/* Bunk bed: yellow bottom bunk for the older son, red top bunk for the middle one. */}
      <group position={[bunkBed.x, FLOOR_Y, bunkBed.z]}>
        {[-1, 1].map((sx) =>
          [-1, 1].map((sz) => (
            <Block key={`${sx}${sz}`} size={[0.1, 1.95, 0.1]} position={[sx * (bunkBed.width / 2 - 0.05), 0.98, sz * (bunkBed.depth / 2 - 0.05)]} color="#c98a4a" />
          )),
        )}
        {[0.3, 1.3].map((y, i) => (
          <group key={y} position={[0, y, 0]}>
            <Block size={[bunkBed.width - 0.05, 0.12, bunkBed.depth - 0.05]} color="#c98a4a" />
            <Block size={[bunkBed.width - 0.15, 0.14, bunkBed.depth - 0.15]} position={[0, 0.13, 0]} color="#f4efe4" />
            <Block size={[bunkBed.width - 0.1, 0.1, 1.3]} position={[0, 0.23, 0.3]} color={i === 0 ? '#f2c84b' : '#d3262e'} />
            <Block size={[0.6, 0.1, 0.32]} position={[0, 0.26, -0.75]} color="#ffffff" />
          </group>
        ))}
        {/* Ladder on the room side. */}
        {[0.75, 1.0, 1.25].map((y) => (
          <Block key={y} size={[0.06, 0.05, 0.4]} position={[bunkBed.width / 2 + 0.02, y, 0.6]} color="#c98a4a" />
        ))}
      </group>

      <group position={[kidBed.x, FLOOR_Y, kidBed.z]}>
        <Block size={[kidBed.width, 0.3, kidBed.depth]} position={[0, 0.18, 0]} color="#f4f4f4" />
        <Block size={[kidBed.width - 0.1, 0.14, kidBed.depth - 0.1]} position={[0, 0.39, 0]} color="#fbf6ff" />
        <Block size={[kidBed.width, 0.1, 1.3]} position={[0, 0.48, 0.3]} color="#cdb3f2" />
        <Block size={[0.6, 0.12, 0.32]} position={[0, 0.5, -0.75]} color="#ffffff" />
        <Block size={[kidBed.width + 0.06, 0.8, 0.1]} position={[0, 0.45, -kidBed.depth / 2]} color="#f2a7c8" />
      </group>

      <group position={[toyChest.x, FLOOR_Y, toyChest.z]}>
        <Block size={[toyChest.width, 0.5, toyChest.depth]} position={[0, 0.25, 0]} color="#d3262e" />
        <Block size={[toyChest.width + 0.04, 0.08, toyChest.depth + 0.04]} position={[0, 0.53, 0]} color="#e8b04a" />
      </group>

      {/* Shelf with toys above the chest. */}
      <group position={[toyChest.x, 1.55, FACE.back + 0.14]}>
        <Block size={[1.4, 0.06, 0.25]} color="#c98a4a" />
        {['#4aa3e8', '#3ddc97', '#f2c84b', '#d1495b'].map((color, i) => (
          <Block key={color} size={[0.18, 0.18 + (i % 2) * 0.1, 0.18]} position={[-0.5 + i * 0.33, 0.13 + (i % 2) * 0.05, 0]} color={color} />
        ))}
      </group>

      {/* Toys on the floor. */}
      <Block size={[0.22, 0.22, 0.22]} position={[3.9, FLOOR_Y + 0.11, -1.5]} color="#d1495b" />
      <group position={[6.3, FLOOR_Y, -1.6]} rotation={[0, 0.5, 0]}>
        <Block size={[0.4, 0.12, 0.22]} position={[0, 0.1, 0]} color="#4aa3e8" />
        <Block size={[0.2, 0.1, 0.2]} position={[-0.03, 0.21, 0]} color="#9fd8ff" />
      </group>
      <group position={[3.7, FLOOR_Y, -3]}>
        <Block size={[0.24, 0.26, 0.18]} position={[0, 0.13, 0]} color="#9a6a45" />
        <Block size={[0.2, 0.18, 0.18]} position={[0, 0.35, 0]} color="#9a6a45" />
      </group>

      <Picture at={[FACE.right - 0.03, -1.9]} size={[0.6, 0.8]} frame="#ffffff" colors={['#4aa3e8', '#f2c84b', '#d3262e']} facing="west" />
      <Picture at={[3.2, FACE.back + 0.03]} y={2.2} size={[0.7, 0.5]} frame="#ffffff" colors={['#3ddc97', '#b58ae6']} facing="south" />
    </group>
  )
}
