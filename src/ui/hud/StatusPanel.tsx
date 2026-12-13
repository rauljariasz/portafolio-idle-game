import { CAREER_LEVELS, careerLevel, careerProgress } from '../../domain/career'
import { NEED_MAX, STUDY_SECONDS_PER_SKILL, efficiency } from '../../domain/game'
import { useState } from 'react'
import type { GameState } from '../../domain/types'
import { ACTIVITY_STATUS, NEEDS } from './activities'
import { Bar } from './Bar'

const LOW_NEED = 25

const startsCollapsed = () => window.matchMedia('(max-width: 640px)').matches

export function StatusPanel({ state }: { state: GameState }) {
  const [collapsed, setCollapsed] = useState(startsCollapsed)
  const eff = Math.round(efficiency(state.needs) * 100)
  const level = careerLevel(state.xp)
  const progress = careerProgress(state.xp)
  const next = CAREER_LEVELS[level + 1]
  return (
    <section className={`panel status${collapsed ? ' status--collapsed' : ''}`} aria-label="Character status">
      <div className="status__header">
        <h1 className="status__name">Raúl Arias</h1>
        <button
          type="button"
          className="status__toggle"
          onClick={() => setCollapsed((c) => !c)}
          aria-expanded={!collapsed}
          aria-controls="status-details"
          aria-label={collapsed ? 'Show full status' : 'Show compact status'}
        >
          {collapsed ? '+' : '−'}
        </button>
      </div>
      <p className="status__career">{CAREER_LEVELS[level]?.title} Developer</p>
      <p className="status__activity">{ACTIVITY_STATUS[state.activity]}</p>
      {NEEDS.map((need) => (
        <Bar
          key={need.key}
          label={need.label}
          value={state.needs[need.key]}
          max={NEED_MAX}
          color={need.color}
          low={state.needs[need.key] < LOW_NEED}
        />
      ))}
      <div id="status-details" className="status__details">
      <Bar label="Next skill" value={state.studySeconds} max={STUDY_SECONDS_PER_SKILL} color="var(--accent)" />
      <Bar
        label={next ? `XP to ${next.title}` : 'Max career level'}
        value={progress.current}
        max={progress.needed}
        color="var(--rarity-epic)"
      />
      <dl className="status__stats">
        <div>
          <dt>Coins</dt>
          <dd>{Math.floor(state.money)}</dd>
        </div>
        <div>
          <dt>Focus</dt>
          <dd className={eff < 100 ? 'warn' : undefined}>{eff}%</dd>
        </div>
        <div>
          <dt>Skills</dt>
          <dd>+{state.earnedSkillIds.length}</dd>
        </div>
      </dl>
      </div>
    </section>
  )
}
