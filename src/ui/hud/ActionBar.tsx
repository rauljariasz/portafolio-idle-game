import { useEffect } from 'react'
import type { ActivityId } from '../../domain/types'
import { ICONS, PixelIcon } from './PixelIcon'
import { ACTIONS } from './activities'

interface ActionBarProps {
  current: ActivityId
  onSelect: (activity: ActivityId) => void
  onOpenCv: () => void
}

export function ActionBar({ current, onSelect, onOpenCv }: ActionBarProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey || e.altKey) return
      const action = ACTIONS.find((a) => a.hotkey === e.key)
      if (action) onSelect(action.id)
      if (e.key.toLowerCase() === 'c') onOpenCv()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onSelect, onOpenCv])

  return (
    <nav className="panel actions" aria-label="Actions">
      {ACTIONS.map((action) => (
        <button
          key={action.id}
          type="button"
          className="action"
          aria-pressed={current === action.id}
          onClick={() => onSelect(action.id)}
        >
          <PixelIcon grid={action.icon} />
          <span className="action__label">{action.label}</span>
          <kbd>{action.hotkey}</kbd>
        </button>
      ))}
      <button type="button" className="action action--cv" onClick={onOpenCv}>
        <PixelIcon grid={ICONS.cv} />
        <span className="action__label">Quick CV</span>
        <kbd>C</kbd>
      </button>
    </nav>
  )
}
