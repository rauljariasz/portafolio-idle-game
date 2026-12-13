/** In-game career ladder. Titles are flavor for the game, never part of the real CV. */
export const CAREER_LEVELS = [
  { title: 'Junior', xp: 0 },
  { title: 'Mid', xp: 600 },
  { title: 'Senior', xp: 2000 },
  { title: 'Lead', xp: 5000 },
  { title: 'Staff', xp: 10_000 },
  { title: 'Principal', xp: 20_000 },
] as const

/** XP per effective second of each productive activity. */
export const XP_PER_SECOND = { work: 1, study: 1.5 } as const

const INCOME_BONUS_PER_LEVEL = 0.25

/** Index into CAREER_LEVELS for the given XP. */
export function careerLevel(xp: number): number {
  let level = 0
  CAREER_LEVELS.forEach((entry, index) => {
    if (xp >= entry.xp) level = index
  })
  return level
}

/** XP gathered inside the current level and XP needed to reach the next one (equal at the top). */
export function careerProgress(xp: number): { current: number; needed: number } {
  const level = careerLevel(xp)
  const floor = CAREER_LEVELS[level]?.xp ?? 0
  const next = CAREER_LEVELS[level + 1]
  if (!next) return { current: 1, needed: 1 }
  return { current: xp - floor, needed: next.xp - floor }
}

export function incomeMultiplier(xp: number): number {
  return 1 + INCOME_BONUS_PER_LEVEL * careerLevel(xp)
}
