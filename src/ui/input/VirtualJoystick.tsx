import { useRef, useState, type PointerEvent } from 'react'
import type { InputController } from './inputController'

const RADIUS = 48

/** Touch joystick for mobile. Writes a normalized direction into the input controller. */
export function VirtualJoystick({ input }: { input: InputController }) {
  const baseRef = useRef<HTMLDivElement>(null)
  const [knob, setKnob] = useState({ x: 0, y: 0 })
  const pointerId = useRef<number | null>(null)

  const update = (e: PointerEvent<HTMLDivElement>) => {
    const rect = baseRef.current?.getBoundingClientRect()
    if (!rect) return
    let dx = e.clientX - (rect.left + rect.width / 2)
    let dy = e.clientY - (rect.top + rect.height / 2)
    const length = Math.hypot(dx, dy)
    if (length > RADIUS) {
      dx = (dx / length) * RADIUS
      dy = (dy / length) * RADIUS
    }
    setKnob({ x: dx, y: dy })
    // Small dead zone so a resting thumb does not walk.
    const strength = Math.min(1, length / RADIUS)
    input.joystick = strength < 0.15 ? { x: 0, z: 0 } : { x: dx / RADIUS, z: dy / RADIUS }
  }

  const release = () => {
    pointerId.current = null
    setKnob({ x: 0, y: 0 })
    input.joystick = { x: 0, z: 0 }
  }

  return (
    <div
      ref={baseRef}
      className="joystick"
      aria-hidden="true"
      onContextMenu={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        // A long press must not start a text selection or the long-press menu.
        e.preventDefault()
        pointerId.current = e.pointerId
        try {
          e.currentTarget.setPointerCapture(e.pointerId)
        } catch {
          // Capture is a nice-to-have (keeps tracking outside the base); never block the joystick on it.
        }
        update(e)
      }}
      onPointerMove={(e) => {
        if (pointerId.current === e.pointerId) update(e)
      }}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <div className="joystick__knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
    </div>
  )
}
