import { XP_PER_SECOND, careerLevel, incomeMultiplier } from './career'
import { rollStudyOutcome } from './skills'
import type { ActivityId, GameEvent, GameState, NeedKey, Needs, Rng, Skill } from './types'
import { modifiers } from './upgrades'

export const NEED_MAX = 100
export const STUDY_SECONDS_PER_SKILL = 60
export const MONEY_PER_SECOND = 1
const STEP_MS = 1000

/** Points lost per second, per need. Full -> empty in 30 / 60 / 45 minutes. */
const DECAY_PER_SECOND: Needs = {
  hunger: NEED_MAX / (30 * 60),
  energy: NEED_MAX / (60 * 60),
  family: NEED_MAX / (45 * 60),
}

/** Restoring activities: which need they fill and how fast (points per second). */
const RESTORES: Partial<Record<ActivityId, { need: NeedKey; perSecond: number }>> = {
  eat: { need: 'hunger', perSecond: NEED_MAX / 30 },
  sleep: { need: 'energy', perSecond: NEED_MAX / 120 },
  family: { need: 'family', perSecond: NEED_MAX / 60 },
}

/** Extra decay multipliers while doing an activity. */
const DECAY_MULTIPLIERS: Partial<Record<ActivityId, Partial<Needs>>> = {
  work: { energy: 2 },
  study: { energy: 2 },
  sleep: { hunger: 0.5 },
}

export interface TickContext {
  rng: Rng
  skillPool: readonly Skill[]
}

export interface TickResult {
  state: GameState
  events: GameEvent[]
}

export function createInitialState(): GameState {
  return {
    activity: 'idle',
    needs: { hunger: NEED_MAX, energy: NEED_MAX, family: NEED_MAX },
    money: 0,
    studySeconds: 0,
    earnedSkillIds: [],
    skillLevels: {},
    xp: 0,
    upgrades: [],
    playedMs: 0,
  }
}

export function setActivity(state: GameState, activity: ActivityId): GameState {
  return { ...state, activity }
}

/** A restoring activity can only start when its need has room to recover. */
const RESTORE_START_LIMIT = NEED_MAX * 0.95

export function canStartActivity(state: GameState, activity: ActivityId): boolean {
  const restore = RESTORES[activity]
  return !restore || state.needs[restore.need] < RESTORE_START_LIMIT
}

/** Productivity multiplier in [0.25, 1]: full while every need is at least half full. */
export function efficiency(needs: Needs): number {
  const lowest = Math.min(needs.hunger, needs.energy, needs.family)
  const healthy = NEED_MAX / 2
  if (lowest >= healthy) return 1
  return 0.25 + 0.75 * (lowest / healthy)
}

/** Advances the game by `deltaMs`, in steps of at most one second. Pure: returns a new state. */
export function tick(state: GameState, deltaMs: number, ctx: TickContext): TickResult {
  let current: GameState = { ...state, needs: { ...state.needs }, earnedSkillIds: [...state.earnedSkillIds], skillLevels: { ...state.skillLevels } }
  const events: GameEvent[] = []
  let remaining = Math.max(0, deltaMs)

  while (remaining > 0) {
    const stepMs = Math.min(STEP_MS, remaining)
    current = step(current, stepMs / 1000, ctx, events)
    current.playedMs += stepMs
    remaining -= stepMs
  }
  return { state: current, events }
}

function step(state: GameState, seconds: number, ctx: TickContext, events: GameEvent[]): GameState {
  const { activity, needs } = state
  const eff = efficiency(needs)
  const multipliers = DECAY_MULTIPLIERS[activity] ?? {}
  const mods = modifiers(state.upgrades)

  for (const key of Object.keys(needs) as NeedKey[]) {
    const decay = DECAY_PER_SECOND[key] * (multipliers[key] ?? 1) * mods.decay[key] * seconds
    needs[key] = clampNeed(needs[key] - decay)
  }

  const restore = RESTORES[activity]
  if (restore) {
    needs[restore.need] = clampNeed(needs[restore.need] + restore.perSecond * mods.restore[restore.need] * seconds)
    if (needs[restore.need] >= NEED_MAX) {
      events.push({ type: 'activity-finished', activity })
      return { ...state, activity: 'idle' }
    }
  }

  if (activity === 'work') {
    const earned = MONEY_PER_SECOND * eff * incomeMultiplier(state.xp) * mods.workIncome * seconds
    return gainXp({ ...state, money: state.money + earned }, XP_PER_SECOND.work * eff * seconds, events)
  }

  if (activity === 'study') {
    const withXp = gainXp(state, XP_PER_SECOND.study * eff * seconds, events)
    const studySeconds = state.studySeconds + eff * mods.studySpeed * seconds
    if (studySeconds < STUDY_SECONDS_PER_SKILL) return { ...withXp, studySeconds }
    return applyStudyOutcome({ ...withXp, studySeconds: studySeconds - STUDY_SECONDS_PER_SKILL }, ctx, events)
  }

  return state
}

function gainXp(state: GameState, amount: number, events: GameEvent[]): GameState {
  const xp = state.xp + amount
  const before = careerLevel(state.xp)
  const after = careerLevel(xp)
  if (after > before) events.push({ type: 'career-up', level: after })
  return { ...state, xp }
}

function applyStudyOutcome(state: GameState, ctx: TickContext, events: GameEvent[]): GameState {
  const outcome = rollStudyOutcome(ctx.skillPool, state.skillLevels, ctx.rng)
  if (!outcome) {
    events.push({ type: 'pool-exhausted' })
    return { ...state, activity: 'idle', studySeconds: 0 }
  }
  if (outcome.kind === 'new') {
    events.push({ type: 'skill-learned', skillId: outcome.skill.id })
    return {
      ...state,
      earnedSkillIds: [...state.earnedSkillIds, outcome.skill.id],
      skillLevels: { ...state.skillLevels, [outcome.skill.id]: 1 },
    }
  }
  events.push({ type: 'skill-leveled', skillId: outcome.skillId, level: outcome.level })
  return { ...state, skillLevels: { ...state.skillLevels, [outcome.skillId]: outcome.level } }
}

function clampNeed(value: number): number {
  return Math.min(NEED_MAX, Math.max(0, value))
}
