import { FURNITURE, INTERACTABLES } from '../../world/layout'

/** Center of the main monitor's screen on the office desk (see Office.tsx). */
export const MONITOR_SCREEN = { x: FURNITURE.desk.x, y: 1.28, z: FURNITURE.desk.z - 0.15 } as const

/** Where the camera sits for the "over the monitor" view: right in front of the screen, at eye level. */
export const SCREEN_CAMERA = { x: MONITOR_SCREEN.x, y: 1.3, z: MONITOR_SCREEN.z + 0.75 } as const

const WORK_SEAT = INTERACTABLES.find((i) => i.activity === 'work')?.pose.position ?? [MONITOR_SCREEN.x, 0, 0.7]

/** True once Raul has reached his chair, so the camera only zooms in after he sits down. */
export function isSeatedAtDesk(point: { x: number; z: number }): boolean {
  return Math.hypot(point.x - WORK_SEAT[0], point.z - WORK_SEAT[2]) < 0.05
}
