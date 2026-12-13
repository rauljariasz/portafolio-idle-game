import { FURNITURE } from '../../../world/layout'
import { Block } from '../Block'
import { FACE, FLOOR_Y, Picture, Plant, Rug } from './parts'

interface OfficeProps {
  keyboard: boolean
  chair: boolean
  secondMonitor: boolean
  laptop: boolean
}

/** Raul's office and living corner: desk setup, RGB tower, bookshelf, posters, sofa. */
export function Office({ keyboard, chair, secondMonitor, laptop }: OfficeProps) {
  const { desk, pcTower, bookshelf, sofaBack, coffeeTable } = FURNITURE
  return (
    <group>
      <Rug x={coffeeTable.x} z={3.7} width={2.8} depth={1.9} color="#cbbfa3" border="#8e7f63" />

      <group position={[desk.x, FLOOR_Y, desk.z]}>
        <Block size={[desk.width, 0.08, desk.depth]} position={[0, 0.76, 0]} color="#2b2e3f" />
        <Block size={[0.08, 0.72, desk.depth - 0.1]} position={[-desk.width / 2 + 0.08, 0.36, 0]} color="#1b1d2a" />
        <Block size={[0.5, 0.6, desk.depth - 0.1]} position={[desk.width / 2 - 0.3, 0.36, 0]} color="#1b1d2a" />
        <Monitor x={0} screen="#3ddc97" />
        {secondMonitor && <Monitor x={0.95} screen="#4aa3e8" angle={-0.35} />}
        <Block size={[0.62, 0.04, 0.2]} position={[0, 0.82, 0.12]} color={keyboard ? '#e8b04a' : '#3b3f4d'} />
        <Block size={[0.1, 0.04, 0.14]} position={[0.45, 0.82, 0.14]} color="#3b3f4d" />
        <Block size={[0.1, 0.12, 0.1]} position={[-0.8, 0.86, 0.1]} color="#ffffff" />
      </group>
      <DeskChair gamer={chair} />

      {/* RGB tower next to the desk. */}
      <group position={[pcTower.x, FLOOR_Y, pcTower.z]}>
        <Block size={[0.45, 0.9, 0.55]} position={[0, 0.45, 0]} color="#1b1d2a" />
        <Block size={[0.02, 0.75, 0.04]} position={[-0.235, 0.45, 0.2]} color="#b58ae6" castShadow={false} />
        {[0.65, 0.35].map((y, i) => (
          <Block key={y} size={[0.02, 0.18, 0.18]} position={[-0.235, y, -0.05]} color={i ? '#4aa3e8' : '#3ddc97'} castShadow={false} />
        ))}
      </group>

      <group position={[bookshelf.x, FLOOR_Y, bookshelf.z]}>
        <Block size={[bookshelf.width, 1.6, bookshelf.depth]} position={[0, 0.8, -0.02]} color="#6b4423" />
        {[0.35, 0.8, 1.25].map((y) =>
          ['#e8b04a', '#d1495b', '#3ddc97', '#4aa3e8', '#9b6bd6'].map((color, i) => (
            <Block key={`${y}-${i}`} size={[0.22, 0.34, 0.36]} position={[-0.56 + i * 0.28, y, 0.08]} color={color} />
          )),
        )}
        {laptop && (
          <group position={[0, 1.6, 0]}>
            <Block size={[0.7, 0.05, 0.45]} position={[0, 0.03, 0]} color="#9a9aa8" />
            <Block size={[0.7, 0.45, 0.04]} position={[0, 0.25, -0.2]} color="#9a9aa8" />
            <Block size={[0.6, 0.36, 0.02]} position={[0, 0.25, -0.17]} color="#3ddc97" castShadow={false} />
          </group>
        )}
      </group>

      {/* Sofa against the front wall, facing the room. */}
      <group position={[sofaBack.x, FLOOR_Y, 4.7]}>
        <Block size={[sofaBack.width, 0.35, 0.9]} position={[0, 0.2, 0]} color="#3a3f4b" />
        <Block size={[sofaBack.width, 0.6, 0.25]} position={[0, 0.6, 0.33]} color="#3a3f4b" />
        {[-1, 1].map((side) => (
          <Block key={side} size={[0.2, 0.55, 0.9]} position={[side * (sofaBack.width / 2 - 0.1), 0.38, 0]} color="#2f333d" />
        ))}
        {[-0.6, 0.6].map((x) => (
          <Block key={x} size={[0.9, 0.1, 0.55]} position={[x, 0.42, -0.1]} color="#4f8f8a" />
        ))}
      </group>

      <group position={[coffeeTable.x, FLOOR_Y, coffeeTable.z]}>
        <Block size={[coffeeTable.width, 0.06, coffeeTable.depth]} position={[0, 0.4, 0]} color="#8a5e33" />
        <Block size={[coffeeTable.width - 0.1, 0.36, coffeeTable.depth - 0.1]} position={[0, 0.2, 0]} color="#6b4423" />
        <Block size={[0.1, 0.12, 0.1]} position={[0.25, 0.49, 0]} color="#ffffff" />
      </group>

      <Plant x={FURNITURE.officePlant.x} z={FURNITURE.officePlant.z} />
      <Picture at={[FACE.right - 0.03, 0.6]} size={[0.6, 0.85]} frame="#1b1d2a" colors={['#1b1d2a', '#b58ae6', '#4aa3e8']} facing="west" />
      <Picture at={[FACE.right - 0.03, 1.6]} y={1.5} size={[0.5, 0.6]} frame="#1b1d2a" colors={['#d1495b', '#1b1d2a']} facing="west" />
    </group>
  )
}

function Monitor({ x, screen, angle = 0 }: { x: number; screen: string; angle?: number }) {
  return (
    <group position={[x, 0, -0.18]} rotation={[0, angle, 0]}>
      <Block size={[0.95, 0.56, 0.06]} position={[0, 1.18, 0]} color="#1b1d2a" />
      <Block size={[0.85, 0.46, 0.02]} position={[0, 1.18, 0.035]} color={screen} castShadow={false} />
      {[0.1, 0, -0.1].map((y, i) => (
        <Block key={y} size={[0.3 + i * 0.15, 0.03, 0.01]} position={[-0.15, 1.18 + y, 0.05]} color="#1b1d2a" castShadow={false} />
      ))}
      <Block size={[0.1, 0.3, 0.1]} position={[0, 0.88, -0.02]} color="#1b1d2a" />
    </group>
  )
}

/** Office chair; the ergonomic upgrade turns it into a tall black-and-red gamer chair. */
function DeskChair({ gamer }: { gamer: boolean }) {
  const color = gamer ? '#1b1d2a' : '#2f6fd6'
  return (
    <group position={[FURNITURE.desk.x, FLOOR_Y, 0.8]}>
      <Block size={[0.58, 0.1, 0.58]} position={[0, 0.45, 0]} color={color} />
      <Block size={[0.58, gamer ? 1.05 : 0.7, 0.1]} position={[0, gamer ? 1.0 : 0.82, 0.3]} color={color} />
      {gamer && <Block size={[0.2, 0.9, 0.02]} position={[0, 1.0, 0.36]} color="#d3262e" castShadow={false} />}
      <Block size={[0.08, 0.4, 0.08]} position={[0, 0.2, 0]} color="#1b1d2a" />
      <Block size={[0.6, 0.05, 0.08]} position={[0, 0.03, 0]} color="#1b1d2a" />
      <Block size={[0.08, 0.05, 0.6]} position={[0, 0.03, 0]} color="#1b1d2a" />
    </group>
  )
}
