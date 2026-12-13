import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { ActivityId } from '../../domain/types'
import { INTERACTABLES } from '../../world/layout'
import { Plate, platePosition, type PlateState } from './Plate'
import type { PlayerTracker } from './Player'

const EAT_POSE = INTERACTABLES.find((i) => i.activity === 'eat')?.pose ?? { position: [0, 0, 0] as const, yaw: 0 }
const SEAT = { x: EAT_POSE.position[0], z: EAT_POSE.position[2] }

/** How much of Raul's plate is left: it empties as the hunger bar refills from where the meal began. */
export function plateFill(startHunger: number, hunger: number): number {
  const room = 100 - startHunger
  if (room <= 0) return 0
  return Math.min(1, Math.max(0, 1 - (hunger - startHunger) / room))
}

/** Progress of the current meal as plate fill (1 = just served), shared by everyone at the table. */
export function useMealFill(activity: ActivityId, hunger: number): number {
  const start = useRef<number | null>(null)
  const eating = activity === 'eat'
  // Remember the hunger at the first render of this meal; forget it once the meal ends.
  if (eating && start.current === null) start.current = hunger
  if (!eating) start.current = null
  return start.current === null ? 1 : plateFill(start.current, hunger)
}

/** Raul's plate: on the table while he eats, emptying with the hunger bar. */
export function RaulMeal({ activity, fill, tracker, reducedMotion }: { activity: ActivityId; fill: number; tracker: PlayerTracker; reducedMotion: boolean }) {
  const plate = useRef<PlateState>({ visible: false, fill: 1 })

  useFrame(() => {
    const seated = Math.hypot(tracker.x - SEAT.x, tracker.z - SEAT.z) < 0.05
    plate.current = { visible: activity === 'eat' && seated, fill }
  })

  return <Plate position={platePosition(SEAT, EAT_POSE.yaw)} state={plate} reducedMotion={reducedMotion} />
}
