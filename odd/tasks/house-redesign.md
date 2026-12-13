# House redesign

Objective: turn the one-room house into a six-room dollhouse (reference image from the user) with furniture per room.
Branch: `feat/house-redesign` (stacked on `feat/iteration-6-polish`) · Delivery: ask-on-risk · Test runner: Vitest (`npm test`).

## Specs

- S1. User: "quiero que hagamos un rediseño de lo que es la casa, quiero que se vea asi o similar: [image] Si quieres arma un plan que cubra habitación por habitación." Approved plan: "Si dale, arrancá con el rediseño de la casa".
- S2. House grows to ~16×11 with low interior walls (≈1.4 m) and open doorways; the roof keeps fading out while Raúl is inside. No save format change.
- S3. Rooms (approved plan): master bedroom (top left: double bed with teal blanket, nightstands with lamps, wardrobe, dresser with mirror, window with curtains, rug, plant, picture; sleep moves here); bathroom (top center: tub, sink with mirror, toilet, white/blue tiles, mat; decorative); kids room (top right: beds for the three kids — a bunk and a single — toy chest, colorful rug, shelves, posters, toys; kids play here); kitchen + dining (bottom left: L counters, stove with hood, fridge, sink, cabinets, tile floor, table with 5 chairs; eat at the table; coffee machine and meal prep on the counter); hall + living (bottom center: front door, TV stand); Raúl's office (bottom right: desk with monitors, gamer chair, RGB tower, bookshelf, posters, sofa, coffee table, plant; work and study here; keyboard/chair/second monitor upgrades on the desk, laptop on the bookshelf).
- S4. Family spots spread over the rooms (partner: dining, sofa, bedroom; kids: their room and the living); nobody walks through walls; a test proves every room is reachable through the doorways. The family walk leaves through the new front door.
- S5. Performance on mobile is measured; merge static geometry if frame rate drops.

## Tasks

- [x] T1 [S2,S4] Layout: rooms, doorways, interior walls, furniture colliders, interaction points; family navigation through doorways; tests — inline — f98b034
- [x] T2 [S2] Shell: floors per room, exterior/interior walls, windows, doors, cutaway — inline — 8f4efcc
- [x] T3 [S3] Rooms — inline — 8f4efcc (one commit with the shell: House imports every room, so per-room commits would not compile on their own)
- [x] T4 [S3,S4] Upgrades and family placement in the new rooms — inline — 8f4efcc
- [x] T5 [S5] Browser check desktop + mobile, performance — inline — 0c0c8d5

## Log

- L1 (2026-12-13) User request with reference image (S1). Plan proposed room by room; user: "Si dale, arrancá con el rediseño de la casa".
- L2 Routing: inline, sequential. Risk: none (no persisted data; positions are not saved).
- 2026-12-12: T2-T5 done. Shell + six rooms in src/ui/scene/house/*. Browser check desktop 1366x768 and mobile 390x844: no console errors; work/eat/sleep poses on the new desk, chair and bed; all upgrades visible (keyboard, gamer chair, second monitor, laptop, meal prep, coffee machine). Sofa spots moved to z 4.5 so kids sit on the seat.
- Performance: draw calls 891 -> 77 (StaticMerge bakes plain Lambert block colors into vertex colors, one mesh per material/shadow bucket; person body parts merged per animated limb; Block shares geometry/materials, OwnMaterials keeps the cutaway occluders separate). Headless frame times use software GL and are not representative.
- Checks: tsc clean, 112/112 tests, vite build OK. Real phone not tested.

