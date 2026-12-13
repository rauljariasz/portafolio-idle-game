# Iteration 2 — Explorable world redesign

Objective: replace the isolated isometric room with an explorable outdoor world, LoL-style follow camera, direct movement (WASD/arrows/joystick) and proximity interactions.
Branch: `feat/iteration-2-world` (stacked on `feat/iteration-1-core`) · Delivery: ask-on-risk · Test runner: Vitest (`npm test`).

## Specs

- S1. No black void. User: "el fondo negro no me gusta, parece Habbo Hotel mas bien, Yo lo estaba pensando mas que se viera afuera de la casa algo". Outdoor world around the house (grass, sky, trees, path, street), keeping low-poly + pixelated look.
- S2. Camera. User: "que la vista fuera como desde arriba al estilo tibia o LoL" → "Vamos con la cámara estilo LoL". Tilted perspective camera (~55°) following Raúl. Roof/front wall fade out when Raúl is inside the house.
- S3. Movement. User: "que el muñeco lo pudieses manejar ya sea con un joistyc si estas en mobile, y si estas en PC con WASD o las flechas". Collisions with walls, furniture and trees; world bounds.
- S4. Proximity interactions. User: "al acercarte a la pc te mostraba las interacciones posibles al igual que la cama o la puerta". Approaching PC, bookshelf, kitchen table, bed or door shows a prompt (E / Space / tap) to start work, study, eat, sleep or family walk. The bottom action bar is removed.
- S5. Idle stays idle (agreed): once started, an activity keeps running hands-free (and offline). Moving cancels it. Restoring activities cannot start while their need is already almost full (fixes iteration-1 gap).
- S6. Kept from iteration 1: domain rules, skill pool, persistence, offline progress, Quick CV (button + `C`), notices.
- Out of scope: family NPCs, photo-accurate Raúl, progression changes, projects, deploy.

## Tasks

- [x] T1 [S3,S4,S5] Pure world logic (layout, collisions, nearby interactable, inside-house) + `canStartActivity` — inline — 4bebd61
- [x] T2 [S1,S2,S3,S4] Scene rewrite: outdoor world, house with cutaway, follow camera, player with poses, keyboard + joystick input, interaction prompt; remove ActionBar — inline — see L3

## Log

- L1 (2026-12-12) User feedback: "No me termina de convencer del todo, el fondo negro no me gusta, parece Habbo Hotel mas bien, Yo lo estaba pensando mas que se viera afuera de la casa algo, y que la vista fuera como desde arriba al estilo tibia o LoL, y que el muñeco lo pudieses manejar ya sea con un joistyc si estas en mobile, y si estas en PC con WASD o las flechas y al acercarte a la pc te mostraba las interacciones posibles al igual que la cama o la puerta". Authorization: "Vamos con la cámara estilo LoL, arrancá la iteración 2".
- L2 Routing: inline (T2 depends on T1; no parallel units).
- L3 (2026-12-12) Verification: 43/43 Vitest (13 new: collisions, sliding, bounds, layout reachability, nearby interactable, canStartActivity), tsc clean, build OK. Browser (1366x768, 390x844): spawn outside, walk into house with roof/front-wall cutaway, door prompt shows "Family time is full" when blocked, walk to PC + E -> sits and earns coins, moving cancels and frees Raul. Fixed during browser checks: camera too close (offset 0,19,13), keyboard hook re-subscribing every tick (callbacks moved to refs), portrait camera width (aspect-based distance + view offset), fog washing out far camera (fog relative to distance), chunky pixels on portrait (area pixel budget). NOT verified: virtual joystick on a real touch device (Playwright resize does not emulate pointer: coarse). Known gaps: bushes are walk-through; headless low FPS makes walking slower because delta is clamped at 0.1 s.
- L4 (2026-12-12) User: "solo que mira como se ve el techo de la casa" (screenshot: roof looked like a skewed flat slab). Cause: non-uniform scale + 45° rotation on the same mesh (three.js applies scale before rotation) turned the 4-sided cone base into a rhombus. Fix: replaced with a gable roof (two tiled slopes, ridge cap, extruded gables). Browser-verified outside and inside (cutaway still hides it).
- L5 (2026-12-12) User reported mobile never loading; cause was Chrome DevTools '3G' throttling, confirmed by user ("Era eso, ya me carga bien"). Touch emulation (pointer: coarse) verified: joystick renders, no errors. Follow-up for polish iteration: blank white screen while loading (no inline loading screen) and 1.18 MB main JS (three.js) -> add loading screen in index.html + lazy-load the 3D scene.
- L6 (2026-12-12) User: "Si adelantalo ahora, y un detalle que note en mobile es que la camara hace un estilo de salto raro, el caminar no se ve de manera fluida como en desktop". (a) Loading: inline critical-CSS boot screen in index.html + React.lazy GameScene -> main chunk 1.18 MB -> 247 KB (78 KB gzip), scene chunk 934 KB. (b) Camera jump measured with touch emulation (375x667 @2x) and a dev-only `window.__game` bridge (stripped from prod): irregular frames (33-200 ms) + frame-rate dependent `min(1, dt*k)` easing + player-only delta clamp made the camera alternate lag/jump. Fix: shared `frameDelta` clamp and `MathUtils.damp` for camera and pose. Camera-vs-player jump per frame p50/p95/max: before 0.087/0.278/0.299, after 0.016/0.027/0.030. Joystick setPointerCapture guarded. Still not verified on a physical phone.
