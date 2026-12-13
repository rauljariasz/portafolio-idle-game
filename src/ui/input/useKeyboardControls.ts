import { useEffect, useRef } from 'react'
import type { InputController } from './inputController'

const DIRECTIONS: Record<string, [number, number]> = {
  KeyW: [0, -1],
  ArrowUp: [0, -1],
  KeyS: [0, 1],
  ArrowDown: [0, 1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
}
const INTERACT_KEYS = new Set(['KeyE', 'Space', 'Enter'])

interface KeyboardControlsOptions {
  input: InputController
  enabled: boolean
  onInteract: () => void
  onOpenCv: () => void
  onOpenUpgrades: () => void
  onOpenProjects: () => void
  onToggleLanguage: () => void
}

/** WASD / arrows move, E / Space / Enter interact, C opens the CV, U upgrades, P projects, L switches language. */
export function useKeyboardControls({ input, enabled, onInteract, onOpenCv, onOpenUpgrades, onOpenProjects, onToggleLanguage }: KeyboardControlsOptions) {
  // Callbacks change often (they close over game state); keep them in refs so held keys survive re-renders.
  const callbacks = useRef({ onInteract, onOpenCv, onOpenUpgrades, onOpenProjects, onToggleLanguage })
  useEffect(() => {
    callbacks.current = { onInteract, onOpenCv, onOpenUpgrades, onOpenProjects, onToggleLanguage }
  })

  useEffect(() => {
    const pressed = new Set<string>()
    const sync = () => {
      let x = 0
      let z = 0
      for (const code of pressed) {
        const dir = DIRECTIONS[code]
        if (dir) {
          x += dir[0]
          z += dir[1]
        }
      }
      input.keyboard = { x: Math.sign(x), z: Math.sign(z) }
    }

    if (!enabled) {
      input.keyboard = { x: 0, z: 0 }
      return
    }

    const onDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.code in DIRECTIONS) {
        e.preventDefault()
        pressed.add(e.code)
        sync()
      } else if (INTERACT_KEYS.has(e.code) && !e.repeat) {
        // Let focused buttons handle their own Space/Enter.
        if (e.target instanceof HTMLButtonElement) return
        e.preventDefault()
        callbacks.current.onInteract()
      } else if (e.code === 'KeyC') {
        callbacks.current.onOpenCv()
      } else if (e.code === 'KeyU') {
        callbacks.current.onOpenUpgrades()
      } else if (e.code === 'KeyP') {
        callbacks.current.onOpenProjects()
      } else if (e.code === 'KeyL' && !e.repeat) {
        callbacks.current.onToggleLanguage()
      }
    }
    const onUp = (e: KeyboardEvent) => {
      if (pressed.delete(e.code)) sync()
    }
    const onBlur = () => {
      pressed.clear()
      sync()
    }

    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
      window.removeEventListener('blur', onBlur)
      input.keyboard = { x: 0, z: 0 }
    }
  }, [input, enabled])
}
