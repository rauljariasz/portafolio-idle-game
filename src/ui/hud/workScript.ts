import type { Locale } from '../../content/locale'

/** One line of the Claude Code panel: what Raul asks, what Claude does, and the outcome. */
export type ScriptLine =
  | { kind: 'prompt'; text: string }
  | { kind: 'text'; text: string }
  | { kind: 'tool'; text: string; detail?: string }
  | { kind: 'ok'; text: string }

export interface WorkSession {
  /** File open in the editor while this session runs. */
  file: string
  code: readonly string[]
  lines: readonly ScriptLine[]
}

/** Scripted pair-programming sessions shown on the monitor while Raul works. They loop. */
export const WORK_SESSIONS: readonly WorkSession[] = [
  {
    file: 'src/domain/upgrades.ts',
    code: [
      "import type { Upgrade } from './types'",
      '',
      '// Coins buy upgrades; each one bends a rule of the game.',
      'export const UPGRADES: readonly Upgrade[] = [',
      "  { id: 'mechanical-keyboard', cost: 120, effects: { workIncome: 1.1 } },",
      "  { id: 'ergonomic-chair', cost: 250, effects: { workIncome: 1.15 } },",
      "  { id: 'coffee-machine', cost: 800, effects: { decay: { energy: 0.75 } } },",
      ']',
      '',
      'export function buyUpgrade(state: GameState, id: UpgradeId) {',
      '  const upgrade = UPGRADES.find((u) => u.id === id)',
      '  if (!upgrade || state.money < upgrade.cost) return state',
      '  return { ...state, money: state.money - upgrade.cost }',
      '}',
    ],
    lines: [
      { kind: 'prompt', text: 'Add a coffee machine upgrade that slows energy decay by 25%' },
      { kind: 'tool', text: 'Read', detail: 'src/domain/upgrades.ts' },
      { kind: 'tool', text: 'Read', detail: 'src/domain/game.ts' },
      { kind: 'text', text: 'Decay modifiers already multiply per need, so this is one new entry.' },
      { kind: 'tool', text: 'Edit', detail: 'src/domain/upgrades.ts' },
      { kind: 'tool', text: 'Edit', detail: 'src/domain/upgrades.test.ts' },
      { kind: 'tool', text: 'Bash', detail: 'npx vitest run upgrades' },
      { kind: 'ok', text: 'Tests 14 passed. Energy now drops 25% slower with the machine.' },
    ],
  },
  {
    file: 'src/ui/scene/FollowCamera.tsx',
    code: [
      "import { MathUtils } from 'three'",
      "import { frameDelta } from './frame'",
      '',
      'useFrame((_, rawDelta) => {',
      '  // Same clamped delta as the player: no jitter on slow frames.',
      '  const dt = frameDelta(rawDelta)',
      '  camera.position.x = MathUtils.damp(camera.position.x, target.x, 10, dt)',
      '  camera.position.z = MathUtils.damp(camera.position.z, target.z, 10, dt)',
      '  camera.lookAt(look)',
      '})',
    ],
    lines: [
      { kind: 'prompt', text: 'The camera jumps on mobile while walking. Find the root cause.' },
      { kind: 'tool', text: 'Grep', detail: 'useFrame' },
      { kind: 'tool', text: 'Read', detail: 'src/ui/scene/FollowCamera.tsx' },
      { kind: 'text', text: 'The easing depends on frame rate and only the player clamps delta.' },
      { kind: 'text', text: 'Irregular mobile frames make the camera lag, then snap.' },
      { kind: 'tool', text: 'Edit', detail: 'src/ui/scene/frame.ts' },
      { kind: 'tool', text: 'Edit', detail: 'src/ui/scene/FollowCamera.tsx' },
      { kind: 'ok', text: 'Shared frameDelta + MathUtils.damp. Smooth at 30 and 120 fps.' },
    ],
  },
  {
    file: 'src/checkout/application/placeOrder.ts',
    code: [
      "import type { PaymentGateway } from '../domain/ports'",
      '',
      'export function placeOrder(payments: PaymentGateway, orders: OrderRepository) {',
      '  return async (cart: Cart): Promise<Order> => {',
      '    const order = Order.fromCart(cart)',
      '    await payments.charge(order.total)',
      '    await orders.save(order)',
      '    return order',
      '  }',
      '}',
    ],
    lines: [
      { kind: 'prompt', text: 'Move the payment SDK out of the checkout use case' },
      { kind: 'tool', text: 'Read', detail: 'src/checkout/application/placeOrder.ts' },
      { kind: 'text', text: 'The use case imports the SDK directly. A port keeps the domain clean.' },
      { kind: 'tool', text: 'Write', detail: 'src/checkout/domain/ports.ts' },
      { kind: 'tool', text: 'Edit', detail: 'src/checkout/application/placeOrder.ts' },
      { kind: 'tool', text: 'Write', detail: 'src/checkout/infrastructure/sdkPaymentGateway.ts' },
      { kind: 'tool', text: 'Bash', detail: 'npm test' },
      { kind: 'ok', text: 'Tests 41 passed. The use case now depends on PaymentGateway only.' },
    ],
  },
  {
    file: 'src/world/family.test.ts',
    code: [
      "import { describe, expect, it } from 'vitest'",
      "import { HOME_SPOTS, nextWaypoint } from './family'",
      '',
      "describe('family navigation', () => {",
      "  it('reaches every spot in the house', () => {",
      '    for (const from of HOME_SPOTS)',
      '      for (const to of HOME_SPOTS)',
      '        expect(walk(from.point, to.point)).toBeLessThan(40)',
      '  })',
      '})',
    ],
    lines: [
      { kind: 'prompt', text: 'Kids get stuck behind the dining table. Write a test first.' },
      { kind: 'tool', text: 'Write', detail: 'src/world/family.test.ts' },
      { kind: 'tool', text: 'Bash', detail: 'npx vitest run family' },
      { kind: 'text', text: 'Red: 6 spot pairs never arrive. Straight lines cross the table.' },
      { kind: 'tool', text: 'Write', detail: 'src/world/navigation.ts' },
      { kind: 'tool', text: 'Bash', detail: 'npx vitest run family' },
      { kind: 'ok', text: 'Green: every room reachable through the doorways.' },
    ],
  },
]

/** Spanish for every non-tool line of each session, in order. Tool calls and code stay as they are. */
const SPOKEN_ES: readonly (readonly string[])[] = [
  [
    'Agrega una mejora de cafetera que haga bajar la energía un 25% más lento',
    'Los modificadores de desgaste ya multiplican por necesidad, así que es una entrada nueva.',
    '14 tests pasaron. Con la cafetera, la energía baja un 25% más lento.',
  ],
  [
    'La cámara salta en el celular al caminar. Encuentra la causa raíz.',
    'El suavizado depende de los fps y solo el jugador limita el delta.',
    'Los frames irregulares del celular hacen que la cámara se atrase y luego salte.',
    'frameDelta compartido + MathUtils.damp. Fluido a 30 y a 120 fps.',
  ],
  [
    'Saca el SDK de pagos del caso de uso del checkout',
    'El caso de uso importa el SDK directamente. Un puerto mantiene limpio el dominio.',
    '41 tests pasaron. El caso de uso ahora depende solo de PaymentGateway.',
  ],
  [
    'Los chicos se traban detrás de la mesa del comedor. Escribe primero un test.',
    'Rojo: 6 pares de puntos nunca llegan. Las líneas rectas cruzan la mesa.',
    'Verde: todas las habitaciones son alcanzables por las puertas.',
  ],
]

/** The monitor sessions in the requested language. */
export function sessionsFor(locale: Locale): readonly WorkSession[] {
  if (locale === 'en') return WORK_SESSIONS
  return WORK_SESSIONS.map((session, i) => {
    let spoken = 0
    return {
      ...session,
      lines: session.lines.map((line) => (line.kind === 'tool' ? line : { ...line, text: SPOKEN_ES[i]?.[spoken++] ?? line.text })),
    }
  })
}
