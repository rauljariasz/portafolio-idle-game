/**
 * Longest frame step the simulation accepts. A slow frame (tab switch, mobile hiccup) is clamped
 * so the player never teleports; every follower (camera) must use the same clamp to stay in sync.
 */
export const MAX_FRAME_DELTA = 0.1

export function frameDelta(rawDelta: number): number {
  return Math.min(rawDelta, MAX_FRAME_DELTA)
}
