import { Suspense, lazy, useCallback, useMemo, useState } from 'react'
import type { SaveRepository } from '../application/ports'
import { SKILL_POOL } from '../content/skillPool'
import { canStartActivity } from '../domain/game'
import type { Interactable } from '../world/layout'
import { CvPanel } from './hud/CvPanel'
import { InteractionPrompt } from './hud/InteractionPrompt'
import { Notices } from './hud/Notices'
import { ICONS, PixelIcon } from './hud/PixelIcon'
import { StatusPanel } from './hud/StatusPanel'
import { createInputController } from './input/inputController'
import { useKeyboardControls } from './input/useKeyboardControls'
import { VirtualJoystick } from './input/VirtualJoystick'
import { useGame } from './useGame'

// three.js is most of the bundle: load the 3D scene in its own chunk so the HUD and CV appear first.
const GameScene = lazy(() => import('./scene/GameScene').then((m) => ({ default: m.GameScene })))

const SKILLS_BY_ID = new Map(SKILL_POOL.map((skill) => [skill.id, skill]))
const findSkill = (id: string) => SKILLS_BY_ID.get(id)

export function App({ repo }: { repo: SaveRepository }) {
  const { state, notices, dismiss, startActivity, resetGame } = useGame(repo)
  const input = useMemo(createInputController, [])
  const touch = useMemo(() => window.matchMedia('(pointer: coarse)').matches, [])
  const [nearby, setNearby] = useState<Interactable | null>(null)
  const [cvOpen, setCvOpen] = useState(false)
  const openCv = useCallback(() => setCvOpen(true), [])
  const closeCv = useCallback(() => setCvOpen(false), [])
  const stopActivity = useCallback(() => startActivity('idle'), [startActivity])

  const canStart = nearby !== null && canStartActivity(state, nearby.activity)
  const interact = useCallback(() => {
    if (state.activity === 'idle' && nearby && canStart) startActivity(nearby.activity)
  }, [state.activity, nearby, canStart, startActivity])

  useKeyboardControls({ input, enabled: !cvOpen, onInteract: interact, onOpenCv: openCv })

  const earnedSkills = useMemo(
    () => state.earnedSkillIds.map(findSkill).filter((s) => s !== undefined),
    [state.earnedSkillIds],
  )

  return (
    <main className="app">
      <Suspense fallback={<p className="scene-loading" role="status">Building the neighborhood...</p>}>
        <GameScene activity={state.activity} input={input} onNearbyChange={setNearby} onCancelActivity={stopActivity} />
      </Suspense>
      <StatusPanel state={state} />
      <button type="button" className="panel cv-button" onClick={openCv} aria-label="Open quick CV">
        <PixelIcon grid={ICONS.cv} />
        <span className="cv-button__label">Quick CV</span>
        {!touch && <kbd>C</kbd>}
      </button>
      <Notices notices={notices} findSkill={findSkill} onDismiss={dismiss} />
      <InteractionPrompt activity={state.activity} nearby={nearby} canStart={canStart} touch={touch} onInteract={interact} />
      {touch && !cvOpen && <VirtualJoystick input={input} />}
      {!touch && <p className="controls-hint">WASD / arrows to move · E to interact</p>}
      {cvOpen && <CvPanel earnedSkills={earnedSkills} onClose={closeCv} onReset={resetGame} />}
    </main>
  )
}
