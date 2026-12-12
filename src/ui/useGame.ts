import { useCallback, useEffect, useRef, useState } from 'react'
import { resumeGame } from '../application/gameSession'
import type { SaveRepository } from '../application/ports'
import { SKILL_POOL } from '../content/skillPool'
import { setActivity, tick, type TickContext } from '../domain/game'
import type { ActivityId, GameEvent, GameState } from '../domain/types'

const TICK_INTERVAL_MS = 250
const AUTOSAVE_INTERVAL_MS = 5000
const ctx: TickContext = { rng: Math.random, skillPool: SKILL_POOL }

export interface GameNotice {
  id: number
  event: GameEvent | { type: 'welcome-back'; offlineMs: number; skillsLearned: number }
}

/** Container hook: owns the game loop, autosave and event notices. UI components stay presentational. */
export function useGame(repo: SaveRepository) {
  const [initial] = useState(() => resumeGame(repo.load(), Date.now(), ctx))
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
    if (initial.offlineMs > 60_000 || skillsLearned > 0) {
      notify([{ type: 'welcome-back', offlineMs: initial.offlineMs, skillsLearned }])
    }
  }, [initial, notify])

  useEffect(() => {
    let last = Date.now()
    let sinceSave = 0
    const id = window.setInterval(() => {
      const now = Date.now()
      const delta = now - last
      last = now
      const result = tick(stateRef.current, delta, ctx)
      stateRef.current = result.state
      setState(result.state)
      notify(result.events)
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

  const resetGame = useCallback(() => {
    resetting.current = true
    repo.clear()
    window.location.reload()
  }, [repo])

  return { state, notices, dismiss, startActivity, resetGame }
}
