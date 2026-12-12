import { useCallback, useMemo, useState } from 'react'
import type { SaveRepository } from '../application/ports'
import { SKILL_POOL } from '../content/skillPool'
import { ActionBar } from './hud/ActionBar'
import { CvPanel } from './hud/CvPanel'
import { Notices } from './hud/Notices'
import { StatusPanel } from './hud/StatusPanel'
import { GameScene } from './scene/GameScene'
import { useGame } from './useGame'

const SKILLS_BY_ID = new Map(SKILL_POOL.map((skill) => [skill.id, skill]))
const findSkill = (id: string) => SKILLS_BY_ID.get(id)

export function App({ repo }: { repo: SaveRepository }) {
  const { state, notices, dismiss, startActivity, resetGame } = useGame(repo)
  const [cvOpen, setCvOpen] = useState(false)
  const openCv = useCallback(() => setCvOpen(true), [])
  const closeCv = useCallback(() => setCvOpen(false), [])

  const earnedSkills = useMemo(
    () => state.earnedSkillIds.map(findSkill).filter((s) => s !== undefined),
    [state.earnedSkillIds],
  )

  return (
    <main className="app">
      <GameScene activity={state.activity} />
      <StatusPanel state={state} />
      <Notices notices={notices} findSkill={findSkill} onDismiss={dismiss} />
      <ActionBar current={state.activity} onSelect={startActivity} onOpenCv={openCv} />
      {cvOpen && <CvPanel earnedSkills={earnedSkills} onClose={closeCv} onReset={resetGame} />}
    </main>
  )
}
