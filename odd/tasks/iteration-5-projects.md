# Iteration 5 — Real projects

Objective: real projects from the CV unlock as Raúl progresses in the game, so playing reveals the portfolio.
Branch: `feat/iteration-5-projects` (stacked on `feat/iteration-4-life`) · Delivery: ask-on-risk · Test runner: Vitest (`npm test`).

## Specs

- S1. Scope from the revised plan: "5 = proyectos reales desbloqueables". Authorization: "Dale, arrancá la iteración 5".
- S2. Project list (user chose "Usar la lista del CV (Recommended)"): the 6 projects from the CV — banking platform (internal social network, microservices), multitenant sports pool, WordPress VIP corporate portal, Starbucks e-commerce for El Salvador, Guatemala and Costa Rica, AI tooling (Claude Code, skills, agents) and this portfolio. Bank and portal clients stay unnamed; Starbucks is named as in the CV. No links other than LinkedIn.
- S3. Unlocking (assumption): unlocks are derived from progress (career level, in-game skills learned), so the save format does not change. This portfolio is unlocked from the start. Locked projects show their title and what unlocks them, with progress.
- S4. UI (assumption): a Projects panel (button + key `P`), a notice when a project unlocks, and an offline summary that mentions unlocks.

## Tasks

- [x] T1 [S2,S3] content/projects.ts + domain/projects.ts (pure unlock rules, tested) — inline — c64414d
- [x] T2 [S3,S4] UI: Projects panel, P key, unlock notices, README — inline

## Log

- L1 (2026-12-13) User: "Dale, arrancá la iteración 5". Then chose "Usar la lista del CV (Recommended)" for the project list.
- L2 Routing: inline, sequential. Risk: none (no persisted format change: unlocks are derived).
- L3 T1: RED (missing module) -> GREEN; content test pins 6 projects, only this portfolio unlocked on a fresh game, no links or phone numbers. 105/105. Unlock schedule: portfolio (start), Starbucks (Mid), AI tooling (3 skills), sports pool (Senior), corporate portal (8 skills), banking platform (Lead).
- L4 T2 browser check: v2 save 2 min old, studying, 2 skills, 1990 XP -> welcome-back summary + promotion to Senior + "Project unlocked" notices for AI tooling and sports pool; P panel shows 4 of 6 unlocked with details, locked ones with lock icon, requirement and progress bar; 1366x768 and 390x844 readable. No page errors.
