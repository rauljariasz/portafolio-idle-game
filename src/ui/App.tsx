import { Suspense, lazy, useCallback, useMemo, useState } from 'react'
import type { SaveRepository } from '../application/ports'
import { SKILL_POOL } from '../content/skillPool'
import { canStartActivity } from '../domain/game'
import type { Interactable } from '../world/layout'
import { CvPanel } from './hud/CvPanel'
import { InteractionPrompt } from './hud/InteractionPrompt'
import { IntroPanel } from './hud/IntroPanel'
import { Notices } from './hud/Notices'
import { ICONS, PixelIcon } from './hud/PixelIcon'
import { StatusPanel } from './hud/StatusPanel'
import { ProjectsPanel } from './hud/ProjectsPanel'
import { UpgradesPanel } from './hud/UpgradesPanel'
import { WorkScreen } from './hud/WorkScreen'
import { createInputController } from './input/inputController'
import { useKeyboardControls } from './input/useKeyboardControls'
import { VirtualJoystick } from './input/VirtualJoystick'
import { SceneBoundary, supportsWebGL } from './scene/SceneBoundary'
import { useI18n } from './i18n/LocaleProvider'
import { useGame } from './useGame'

// three.js is most of the bundle: load the 3D scene in its own chunk so the HUD and CV appear first.
const GameScene = lazy(() => import('./scene/GameScene').then((m) => ({ default: m.GameScene })))

const SKILLS_BY_ID = new Map(SKILL_POOL.map((skill) => [skill.id, skill]))
const findSkill = (id: string) => SKILLS_BY_ID.get(id)

export function App({ repo }: { repo: SaveRepository }) {
  const { state, notices, dismiss, startActivity, buy, resetGame, isNewGame } = useGame(repo)
  const { t, toggleLocale } = useI18n()
  const webgl = useMemo(supportsWebGL, [])
  const input = useMemo(createInputController, [])
  const touch = useMemo(() => window.matchMedia('(pointer: coarse)').matches, [])
  const [nearby, setNearby] = useState<Interactable | null>(null)
  const [panel, setPanel] = useState<'intro' | 'cv' | 'upgrades' | 'projects' | null>(isNewGame ? 'intro' : null)
  const openCv = useCallback(() => setPanel('cv'), [])
  const openUpgrades = useCallback(() => setPanel('upgrades'), [])
  const openProjects = useCallback(() => setPanel('projects'), [])
  const closePanel = useCallback(() => setPanel(null), [])
  const stopActivity = useCallback(() => startActivity('idle'), [startActivity])
  const [screenView, setScreenView] = useState(false)
  const reducedMotion = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const onMonitor = screenView && state.activity === 'work'

  const canStart = nearby !== null && canStartActivity(state, nearby.activity)
  const interact = useCallback(() => {
    if (state.activity === 'idle' && nearby && canStart) startActivity(nearby.activity)
  }, [state.activity, nearby, canStart, startActivity])

  useKeyboardControls({ input, enabled: panel === null, onInteract: interact, onOpenCv: openCv, onOpenUpgrades: openUpgrades, onOpenProjects: openProjects, onToggleLanguage: toggleLocale })

  const earnedSkills = useMemo(
    () => state.earnedSkillIds.map(findSkill).filter((s) => s !== undefined),
    [state.earnedSkillIds],
  )

  return (
    <main className="app">
      {webgl ? (
        <SceneBoundary fallback={<SceneFallback />}>
          <Suspense fallback={<p className="scene-loading" role="status">{t.loading}</p>}>
            <GameScene activity={state.activity} upgrades={state.upgrades} input={input} onNearbyChange={setNearby} onCancelActivity={stopActivity} onScreenViewChange={setScreenView} paused={onMonitor} hunger={state.needs.hunger} />
          </Suspense>
        </SceneBoundary>
      ) : (
        <SceneFallback />
      )}
      <StatusPanel state={state} />
      <div className="hud-buttons">
        <button type="button" className="panel hud-button" onClick={openCv} aria-label={t.hud.openCv}>
          <PixelIcon grid={ICONS.cv} />
          <span className="hud-button__label">{t.hud.quickCv}</span>
          {!touch && <kbd>C</kbd>}
        </button>
        <button type="button" className="panel hud-button" onClick={openUpgrades} aria-label={t.hud.openUpgrades}>
          <PixelIcon grid={ICONS.shop} />
          <span className="hud-button__label">{t.hud.upgrades}</span>
          {!touch && <kbd>U</kbd>}
        </button>
        <button type="button" className="panel hud-button" onClick={openProjects} aria-label={t.hud.openProjects}>
          <PixelIcon grid={ICONS.projects} />
          <span className="hud-button__label">{t.hud.projects}</span>
          {!touch && <kbd>P</kbd>}
        </button>
        <LanguageButton touch={touch} />
      </div>
      <Notices notices={notices} findSkill={findSkill} onDismiss={dismiss} />
      {onMonitor && <WorkScreen state={state} reducedMotion={reducedMotion} touch={touch} onStop={stopActivity} />}
      <InteractionPrompt activity={state.activity} nearby={nearby} canStart={canStart} touch={touch} onInteract={interact} />
      {webgl && touch && panel === null && <VirtualJoystick input={input} />}
      {webgl && !touch && <p className="controls-hint">{t.controlsHint}</p>}
      {panel === 'intro' && <IntroPanel touch={touch} onStart={closePanel} onOpenCv={openCv} />}
      {panel === 'cv' && (
        <CvPanel earnedSkills={earnedSkills} skillLevels={state.skillLevels} onClose={closePanel} onReset={resetGame} />
      )}
      {panel === 'upgrades' && <UpgradesPanel state={state} onBuy={buy} onClose={closePanel} />}
      {panel === 'projects' && <ProjectsPanel state={state} onClose={closePanel} />}
    </main>
  )
}

function SceneFallback() {
  const { t } = useI18n()
  return (
    <div className="scene-fallback" role="status">
      {t.fallback.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </div>
  )
}

/** EN / ES switch: shows both codes with the active one highlighted, so it reads in either language. */
function LanguageButton({ touch }: { touch: boolean }) {
  const { locale, t, toggleLocale } = useI18n()
  return (
    <button type="button" className="panel hud-button hud-button--language" onClick={toggleLocale} aria-label={t.switchLanguage} title={t.switchLanguage}>
      <span className="language-switch" aria-hidden="true">
        <span className={locale === 'en' ? 'is-active' : undefined}>EN</span>
        <span className={locale === 'es' ? 'is-active' : undefined}>ES</span>
      </span>
      {!touch && <kbd>L</kbd>}
    </button>
  )
}
