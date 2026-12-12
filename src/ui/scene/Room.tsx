import { Block } from './Block'

const ROOM = 10
const WALL_HEIGHT = 3

/** House interior: walls on the two far sides so the isometric camera looks inside. */
export function Room() {
  return (
    <group>
      {/* floor with a checker pattern */}
      {Array.from({ length: ROOM * ROOM }, (_, i) => {
        const x = (i % ROOM) - ROOM / 2 + 0.5
        const z = Math.floor(i / ROOM) - ROOM / 2 + 0.5
        const dark = (Math.floor(x) + Math.floor(z)) % 2 === 0
        return <Block key={i} size={[1, 0.2, 1]} position={[x, -0.1, z]} color={dark ? '#6b4a32' : '#7a5639'} />
      })}
      <Block size={[ROOM, WALL_HEIGHT, 0.3]} position={[0, WALL_HEIGHT / 2, -ROOM / 2 - 0.15]} color="#8a8fb0" />
      {/* left wall with a door gap at z in [2.5, 4.5] */}
      <Block size={[0.3, WALL_HEIGHT, 7.5]} position={[-ROOM / 2 - 0.15, WALL_HEIGHT / 2, -1.25]} color="#7c81a3" />
      <Block size={[0.3, WALL_HEIGHT, 0.5]} position={[-ROOM / 2 - 0.15, WALL_HEIGHT / 2, 4.75]} color="#7c81a3" />
      <Block size={[0.3, 0.8, 2]} position={[-ROOM / 2 - 0.15, WALL_HEIGHT - 0.4, 3.5]} color="#7c81a3" />
      <Block size={[0.15, 2.2, 1.9]} position={[-ROOM / 2 - 0.1, 1.1, 3.5]} color="#5a3a22" />

      <Desk />
      <Bookshelf />
      <Bed />
      <KitchenTable />
      <Block size={[2.4, 0.05, 1.6]} position={[0.5, 0.03, 1]} color="#b0413e" />
    </group>
  )
}

function Desk() {
  return (
    <group position={[-3, 0, -4.2]}>
      <Block size={[2.2, 0.15, 1]} position={[0, 1, 0]} color="#a0703f" />
      <Block size={[0.15, 1, 0.9]} position={[-1, 0.5, 0]} color="#8a5e33" />
      <Block size={[0.15, 1, 0.9]} position={[1, 0.5, 0]} color="#8a5e33" />
      {/* monitor */}
      <Block size={[1.1, 0.7, 0.08]} position={[0, 1.55, -0.25]} color="#1b1d2a" />
      <Block size={[0.95, 0.55, 0.02]} position={[0, 1.55, -0.2]} color="#3ddc97" />
      <Block size={[0.12, 0.3, 0.12]} position={[0, 1.15, -0.3]} color="#1b1d2a" />
      <Block size={[0.7, 0.04, 0.25]} position={[0, 1.1, 0.15]} color="#2b2e3f" />
      {/* chair */}
      <Block size={[0.7, 0.12, 0.7]} position={[0, 0.55, 1]} color="#2f6fd6" />
      <Block size={[0.7, 0.8, 0.12]} position={[0, 1, 1.35]} color="#2f6fd6" />
    </group>
  )
}

function Bookshelf() {
  const colors = ['#e8b04a', '#d1495b', '#3ddc97', '#4aa3e8', '#9b6bd6']
  return (
    <group position={[0.6, 0, -4.6]}>
      <Block size={[1.8, 2.4, 0.6]} position={[0, 1.2, 0]} color="#6b4423" />
      {[0.6, 1.3, 2].map((y) =>
        colors.map((color, i) => (
          <Block key={`${y}-${i}`} size={[0.22, 0.5, 0.45]} position={[-0.6 + i * 0.3, y, 0.1]} color={color} />
        )),
      )}
    </group>
  )
}

function Bed() {
  return (
    <group position={[3.4, 0, -3]}>
      <Block size={[1.6, 0.5, 2.6]} position={[0, 0.25, 0]} color="#5a3a22" />
      <Block size={[1.5, 0.2, 2.5]} position={[0, 0.6, 0]} color="#e9e4f0" />
      <Block size={[1.5, 0.22, 1.6]} position={[0, 0.65, 0.45]} color="#4aa3e8" />
      <Block size={[1, 0.2, 0.5]} position={[0, 0.8, -0.9]} color="#ffffff" />
      <Block size={[1.6, 1, 0.15]} position={[0, 0.75, -1.35]} color="#5a3a22" />
    </group>
  )
}

function KitchenTable() {
  return (
    <group position={[-3.4, 0, 2.4]}>
      <Block size={[1.6, 0.12, 1.2]} position={[0, 0.9, 0]} color="#c08a54" />
      {[
        [-0.7, -0.5],
        [0.7, -0.5],
        [-0.7, 0.5],
        [0.7, 0.5],
      ].map(([x, z]) => (
        <Block key={`${x}${z}`} size={[0.1, 0.9, 0.1]} position={[x ?? 0, 0.45, z ?? 0]} color="#8a5e33" />
      ))}
      <Block size={[0.4, 0.08, 0.4]} position={[0, 1, -0.2]} color="#ffffff" />
      <Block size={[0.2, 0.15, 0.2]} position={[0, 1.1, -0.2]} color="#d1495b" />
    </group>
  )
}
