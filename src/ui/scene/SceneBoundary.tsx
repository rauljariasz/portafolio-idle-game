import { Component, type ReactNode } from 'react'

/** True when the browser can create a WebGL context. */
export function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
  } catch {
    return false
  }
}

/** Keeps the HUD, CV and projects usable if the 3D scene cannot run or crashes. */
export class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.error('3D scene failed, falling back to the HUD only.', error)
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
