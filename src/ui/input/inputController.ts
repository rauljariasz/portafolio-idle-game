import type { Vec2 } from '../../world/movement'

/**
 * Mutable movement input shared between input sources (keyboard, joystick) and the render loop.
 * Lives outside React state on purpose: it changes every frame and must not trigger re-renders.
 */
export interface InputController {
  keyboard: Vec2
  joystick: Vec2
  /** Combined direction, length clamped to 1. */
  read(): Vec2
}

export function createInputController(): InputController {
  return {
    keyboard: { x: 0, z: 0 },
    joystick: { x: 0, z: 0 },
    read() {
      const x = this.keyboard.x + this.joystick.x
      const z = this.keyboard.z + this.joystick.z
      const length = Math.hypot(x, z)
      return length > 1 ? { x: x / length, z: z / length } : { x, z }
    },
  }
}
