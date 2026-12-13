import { useCallback, useEffect, useRef, useState } from 'react'
import { resumeGame } from '../application/gameSession'
import type { SaveRepository } from '../application/ports'
import { PROJECTS } from '../content/projects'
import { SKILL_POOL } from '../content/skillPool'
import { setActivity, tick, type TickContext } from '../domain/game'
import { newlyUnlocked } from '../domain/projects'
import { buyUpgrade, type BuyResult } from '../domain/upgrades'
import type { ActivityId, GameEvent, GameState, UpgradeId } from '../domain/types'

const TICK_INTERVAL_MS = 250
const AUTOSAVE_INTERVAL_MS = 5000
const ctx: TickContext = { rng: Math.random, skillPool: SKILL_POOL }

export interface GameNotice {
  id: number
  event:
    | GameEvent
    | { type: 'welcome-back'; offlineMs: number; skillsLearned: number; levelUps: number }
    | { type: 'upgrade-bought'; upgrade: UpgradeId }
    | { type: 'project-unlocked'; projectId: string }
}

/** Container hook: owns the game loop, autosave and event notices. UI components stay presentational. */
export function useGame(repo: SaveRepository) {
  const [initial] = useState(() => {
    const saved = repo.load()
    const resumed = resumeGame(saved, Date.now(), ctx)
    // Projects only count as unlocked "while away" when there was a save to compare against.
    const unlocked = saved ? newlyUnlocked(PROJECTS, saved.state, resumed.state) : []
    return { ...resumed, unlocked, isNewGame: saved === null }
  })
  const stateRef = useRef<GameState>(initial.state)
  const [state, setState] = useState<GameState>(initial.state)
  const [notices, setNotices] = useState<GameNotice[]>([])
  const noticeId = useRef(0)

  const notify = useCallback((events: GameNotice['event'][]) => {
    if (events.length === 0) return
    const created = events.map((event) => ({ id: ++noticeId.current, event }))
    setNotices((prev) => [...prev, ...created].slice(-5))
  }, [])

  const dismiss = useCallback((id: number) => {
    setNotices((prev) => prev.filter((n) => n.id !== id))
  }, [])

  const resetting = useRef(false)

  const save = useCallback(() => {
    if (resetting.current) return
    repo.save({ state: stateRef.current, savedAt: Date.now() })
  }, [repo])

  // Summarize offline progress in a single notice, once (StrictMode runs effects twice in dev).
  const offlineReported = useRef(false)
  useEffect(() => {
    if (offlineReported.current) return
    offlineReported.current = true
    const skillsLearned = initial.events.filter((e) => e.type === 'skill-learned').length
    const levelUps = initial.events.filter((e) => e.type === 'skill-leveled').length
    const promotions = initial.events.filter((e) => e.type === 'career-up')
    const unlocks = initial.unlocked.map((projectId) => ({ type: 'project-unlocked' as const, projectId }))
    if (initial.offlineMs > 60_000 || skillsLearned > 0 || levelUps > 0 || unlocks.length > 0) {
      notify([{ type: 'welcome-back', offlineMs: initial.offlineMs, skillsLearned, levelUps }, ...promotions, ...unlocks])
    }
  }, [initial, notify])

  useEffect(() => {
    let last = Date.now()
    let sinceSave = 0
    const id = window.setInterval(() => {
      const now = Date.now()
      const delta = now - last
      last = now
      const before = stateRef.current
      const result = tick(before, delta, ctx)
      stateRef.current = result.state
      setState(result.state)
      const unlocks = newlyUnlocked(PROJECTS, before, result.state).map((projectId) => ({ type: 'project-unlocked' as const, projectId }))
      notify([...result.events, ...unlocks])
      sinceSave += delta
      if (sinceSave >= AUTOSAVE_INTERVAL_MS) {
        sinceSave = 0
        save()
      }
    }, TICK_INTERVAL_MS)

    const onHide = () => {
      if (document.visibilityState === 'hidden') save()
    }
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('pagehide', save)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('pagehide', save)
      save()
    }
  }, [notify, save])

  const startActivity = useCallback(
    (activity: ActivityId) => {
      if (stateRef.current.activity === activity) return
      const next = setActivity(stateRef.current, activity)
      stateRef.current = next
      setState(next)
      save()
    },
    [save],
  )

  const buy = useCallback(
    (upgrade: UpgradeId): BuyResult => {
      const result = buyUpgrade(stateRef.current, upgrade)
      if (result.ok) {
        stateRef.current = result.state
        setState(result.state)
        save()
        notify([{ type: 'upgrade-bought', upgrade }])
      }
      return result
    },
    [notify, save],
  )

  const resetGame = useCallback(() => {
    resetting.current = true
    repo.clear()
    window.location.reload()
  }, [repo])

  return { state, notices, dismiss, startActivity, buy, resetGame, isNewGame: initial.isNewGame }
}
