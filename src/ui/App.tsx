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
import { ProjectsPanel } from './hud/ProjectsPanel'
import { UpgradesPanel } from './hud/UpgradesPanel'
import { createInputController } from './input/inputController'
import { useKeyboardControls } from './input/useKeyboardControls'
import { VirtualJoystick } from './input/VirtualJoystick'
import { useGame } from './useGame'

// three.js is most of the bundle: load the 3D scene in its own chunk so the HUD and CV appear first.
const GameScene = lazy(() => import('./scene/GameScene').then((m) => ({ default: m.GameScene })))

const SKILLS_BY_ID = new Map(SKILL_POOL.map((skill) => [skill.id, skill]))
const findSkill = (id: string) => SKILLS_BY_ID.get(id)

export function App({ repo }: { repo: SaveRepository }) {
  const { state, notices, dismiss, startActivity, buy, resetGame } = useGame(repo)
  const input = useMemo(createInputController, [])
  const touch = useMemo(() => window.matchMedia('(pointer: coarse)').matches, [])
  const [nearby, setNearby] = useState<Interactable | null>(null)
  const [panel, setPanel] = useState<'cv' | 'upgrades' | 'projects' | null>(null)
  const openCv = useCallback(() => setPanel('cv'), [])
  const openUpgrades = useCallback(() => setPanel('upgrades'), [])
  const openProjects = useCallback(() => setPanel('projects'), [])
  const closePanel = useCallback(() => setPanel(null), [])
  const stopActivity = useCallback(() => startActivity('idle'), [startActivity])

  const canStart = nearby !== null && canStartActivity(state, nearby.activity)
  const interact = useCallback(() => {
    if (state.activity === 'idle' && nearby && canStart) startActivity(nearby.activity)
  }, [state.activity, nearby, canStart, startActivity])

  useKeyboardControls({ input, enabled: panel === null, onInteract: interact, onOpenCv: openCv, onOpenUpgrades: openUpgrades, onOpenProjects: openProjects })

  const earnedSkills = useMemo(
    () => state.earnedSkillIds.map(findSkill).filter((s) => s !== undefined),
    [state.earnedSkillIds],
  )

  return (
    <main className="app">
      <Suspense fallback={<p className="scene-loading" role="status">Building the neighborhood...</p>}>
        <GameScene activity={state.activity} upgrades={state.upgrades} input={input} onNearbyChange={setNearby} onCancelActivity={stopActivity} />
      </Suspense>
      <StatusPanel state={state} />
      <div className="hud-buttons">
        <button type="button" className="panel hud-button" onClick={openCv} aria-label="Open quick CV">
          <PixelIcon grid={ICONS.cv} />
          <span className="hud-button__label">Quick CV</span>
          {!touch && <kbd>C</kbd>}
        </button>
        <button type="button" className="panel hud-button" onClick={openUpgrades} aria-label="Open upgrades">
          <PixelIcon grid={ICONS.shop} />
          <span className="hud-button__label">Upgrades</span>
          {!touch && <kbd>U</kbd>}
        </button>
        <button type="button" className="panel hud-button" onClick={openProjects} aria-label="Open projects">
          <PixelIcon grid={ICONS.projects} />
          <span className="hud-button__label">Projects</span>
          {!touch && <kbd>P</kbd>}
        </button>
      </div>
      <Notices notices={notices} findSkill={findSkill} onDismiss={dismiss} />
      <InteractionPrompt activity={state.activity} nearby={nearby} canStart={canStart} touch={touch} onInteract={interact} />
      {touch && panel === null && <VirtualJoystick input={input} />}
      {!touch && <p className="controls-hint">WASD / arrows to move · E to interact · C CV · U upgrades · P projects</p>}
      {panel === 'cv' && (
        <CvPanel earnedSkills={earnedSkills} skillLevels={state.skillLevels} onClose={closePanel} onReset={resetGame} />
      )}
      {panel === 'upgrades' && <UpgradesPanel state={state} onBuy={buy} onClose={closePanel} />}
      {panel === 'projects' && <ProjectsPanel state={state} onClose={closePanel} />}
    </main>
  )
}
