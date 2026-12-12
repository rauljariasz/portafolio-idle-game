# Iteration 1 — Core idle loop

Objective: playable core of the idle-game portfolio (needs, 5 actions, save/load, quick CV, minimal low-poly pixelated scene).
Branch: `feat/iteration-1-core` · Delivery: ask-on-risk · Test runner: Vitest (`npm test`).

## Specs

- S1. Idle browser game as personal portfolio. Only playable character is "Raul Arias", a programmer with base skills (the user's real skills). User: "las acciones serian trabajar, estudiar, comer, dormir y pasear con tu familia".
- S2. Needs bars. User: "tendras una barra que te pedire comer cada cierto tiempo, una para dormir y otra para pasear con tu familia (Salir de casa)". Needs decay over time; low needs slow down work/study (agreed in plan).
- S3. Persistence. User: "el progreso se guarda en localstorage". Versioned save; offline progress computed from elapsed time on load (agreed in plan).
- S4. Quick CV from day 1. User: "desde el dia 1 se podra Ver el CV rapido que serian las 'skill' base, y a medida que se estudia es que se ganaran skills extras." Base skills come from the real CV (no phone number published). Real skills and in-game earned skills are shown in separate sections.
- S5. Study mechanic. User: "Tengamos un arreglo de una gran cantidad de skills y que se ganen aleatoriamente, estudiando no obtendras certificaciones si no que sumaras skills, incluye skills tanto de programación como herramientas con IA y de IA engineer". Pool with rarity tiers, weighted random, no duplicates, injected RNG for deterministic tests.
- S6. Visuals. User: "Vamos con low-poly por código y efecto pixelado". Minimal scene in iteration 1: room + blocky Raul, isometric orthographic camera, low-res render scaled with nearest filtering. No copied Tibia/LoL assets.
- S7. Architecture (agreed): hexagonal — `src/domain` (pure TS), `src/application` (tick/actions/offline), `src/infrastructure` (localStorage repo), `src/ui` (React HUD + R3F scene adapter).
- Out of scope (later): family NPCs walking around the house ("eso lo podemos agregar despues"), unlockable projects, animations, deploy.

## Tasks

- [x] T1 [S7] Scaffold Vite + React + TS + R3F + Vitest — inline — 80f5bea
- [x] T2 [S1,S2,S5] Domain: needs, actions, skill pool + weighted roll, with tests — inline — b13459e
- [x] T3 [S3] Application tick/offline + localStorage repository, with tests — inline — 39bbd29
- [x] T4 [S4,S6] UI: HUD (bars, actions, quick CV) + minimal pixelated scene — inline — see L3

## Log

- L1 (2026-12-12) Original request: "quiero realizar un nuevo portafolio personal, pero no cualquier portafolio, quiero que este portafolio sea un juego iddle en el navegador, donde sera un programador con unas habilidades base (Las mias) y bueno basicamente las acciones serian trabajar, estudiar, comer, dormir y pasear con tu familia, Basicamente tendras una barra que te pedire comer cada cierto tiempo, una para dormir y otra para pasear con tu familia (Salir de casa) El unico personaje que se podra manejar es el principal (Raul Arias), el progreso se guarda en localstorage". Authorization: "Dale, arrancá con la iteración 1".
- L2 Routing: all tasks inline (no Writer trigger: units are sequential and dependent).
- L3 (2026-12-12) Verification: 30/30 Vitest, tsc clean, vite build OK (bundle 1.1 MB, three.js; code-split later). Browser-checked at 1366x768 and 390x844: walking to stations, coins, autosave, offline progress (10 min away -> skills learned, needs decayed), Quick CV with real vs in-game sections. Bugs found and fixed in browser: offline 'welcome back' notice dropped by the 5-notice cap and duplicated under StrictMode -> single summary notice with a once-guard; status panel covered the room on portrait -> camera setViewOffset. Known UX gaps for next iteration: starting a restore activity at ~100% ends instantly; Raul stands through the desk chair instead of sitting; no in-scene feedback for sleeping/eating beyond position.
