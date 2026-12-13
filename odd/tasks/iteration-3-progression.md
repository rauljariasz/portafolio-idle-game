# Iteration 3 — Progression

Objective: give long-term goals to the idle loop: career XP/levels, skill levels, coins spent on upgrades, plus pending UX fixes.
Branch: `feat/iteration-3-progression` (stacked on `feat/iteration-2-world`) · Delivery: ask-on-risk · Test runner: Vitest (`npm test`).

## Specs

- S1. Iteration scope as agreed in the revised plan: "Progresión: niveles de skills, coins con utilidad y los arreglos de UX que quedaron pendientes". Authorization: "Dale, arrancá la iteración 3".
- S2. Career (assumption, announced to the user): work and study grant XP scaled by focus; titles Junior → Mid → Senior → Lead → Staff → Principal; each level raises work income. In-game only, never shown as part of the real CV.
- S3. Skill levels (assumption): in-game skills have levels 1–5. Finishing a study session either learns a new skill or levels up an owned one (weighted by rarity for new skills). Study only "exhausts" when every pool skill is owned at max level. Supersedes iteration-1 S5 "no duplicates": a repeat becomes a level-up.
- S4. Upgrades (assumption): coins buy one-time upgrades with gameplay effects (work income, study speed, need decay/restore). Owned upgrades are visible in the scene. Buying requires enough coins and is not repeatable.
- S5. Save compatibility: existing v1 saves migrate to v2 without losing needs, coins, skills or activity. Corrupt or unknown saves still load as null (fresh game).
- S6. Pending UX fix: bushes block movement like trees.
- Out of scope: family NPCs, projects, deploy, photo-accurate Raúl.

## Tasks

- [x] T1 [S2,S3,S4] Domain: career XP/levels, skill levels in study outcome, upgrades + modifiers + buy — inline — adccbf8
- [x] T2 [S5] Persistence v2 + v1 migration — inline — Risk: item 1 (persisted format change) → own commit + independent verifier — dc291b2, hardening 8df2594
- [x] T3 [S2,S3,S4] UI: career in status, upgrades panel, skill levels in CV, notices, upgrades in scene — inline — d828945 (+ README)
- [x] T4 [S6] Bush colliders in world layout — inline — 157226f

## Log

- L1 (2026-12-13) Request: "Dale, arrancá la iteración 3". Revised plan item 3: "Progresión: niveles de skills, coins con utilidad y los arreglos de UX que quedaron pendientes". Design defaults S2–S4 announced to the user before implementation as assumptions.
- L2 Routing: inline, sequential (T2 depends on T1 state shape, T3 on T1/T2).
- L3 T1 done: 62/62 tests, tsc clean. Commit adccbf8.
- L4 T2: RED 4 failing migration tests, GREEN 70/70. Commit dc291b2. Independent verifier (sonnet): S5 PASS, no blockers; S3 PARTIAL on hand-edited saves (levels out of 1..5, duplicate skills/upgrades, negative xp, missing level discarded the save). Probes added as regression tests (RED 9), fixed by repairing instead of rejecting: 81/81. Commit 8df2594. Verifier scratch removed.
- L5 T4: bushes moved to world/layout with seeded RNG (world/seededRandom.ts) and added to COLLIDERS; door-to-street path test. Commit 157226f. Family car adds a collider via collidersFor(upgrades); all interaction points stay reachable with every upgrade.
- L6 T3: browser checks at 1366x768 — real v1 save migrated in the app (activity, coins, skills kept; autosave rewrote it as version 2 with skillLevels/xp/upgrades); offline summary now counts level-ups and promotions; bought all 7 upgrades through the U panel (5000 -> 930 coins, all Owned); scene shows second monitor, gold keyboard, black chair, laptop, coffee machine, meal prep and parked car. 390x844: HUD buttons 56x56. 81/81 tests, build OK (main 254 KB / 80 KB gzip). Commit d828945.
