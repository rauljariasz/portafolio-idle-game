# Iteration 4 — Life

Objective: bring the house to life: Raúl modeled from his photo, his family living in the house, a real family walk, and animations.
Branch: `feat/iteration-4-life` (stacked on `feat/iteration-3-progression`) · Delivery: ask-on-risk · Test runner: Vitest (`npm test`).

## Specs

- S1. Scope from the revised plan: "4 = vida: NPCs de la familia, paseo familiar, Raúl desde fotos, animaciones". Authorization: "Si dale".
- S2. Raúl looks like his reference photo ("la foto de mi persona"): black t-shirt, tan skin, black hair with a high fade and a quiff. Shoes and pants are assumptions (not visible in the photo).
- S3. Family from the reference photo: "Mi pareja 30 años, Mi hijo mayor 10 años, Mi hijo del medio 8 años y mi hija menor 6 años". Looks taken from the photo (assumption about who is who): partner — long wavy black hair, glasses, black top and pants, white handbag; older son — gray polo, dark pants, short hair; middle son — red polo, black pants, red cap worn backwards; daughter — lilac dress with a lilac bow, pigtails, white shoes. Heights scaled by age. Privacy (assumption): no names in the game, the photo is not stored in the repository.
- S4. From iteration 1 Log: "la familia debe estar en la casa caminando o haciendo cosas ramdons". Family members wander inside the house between spots and do random things (stand, sit, play, read), without walking through walls or furniture.
- S5. Family walk (assumption): starting "Go for a walk with the family" makes Raúl lead the family out the door and along the sidewalk, in single file, until the activity ends or is cancelled; then the family goes back inside.
- S6. Animations: walking swing for everyone, idle breathing, kids bounce when playing; reduced-motion respected.

## Tasks

- [x] T1 [S2] Raúl restyled from his photo — inline — a91c13d
- [x] T2 [S4,S5] world/family.ts: members, home spots, wander brain, door waypoints, walk route + formation (pure, tested) — inline — 94d93bc
- [x] T3 [S3,S6] Generic PersonModel with looks (Raúl + 4 family members) — inline — see T4 commit
- [x] T4 [S4,S5,S6] Scene wiring: Family component, Raúl follows the walk route, browser verification, README — inline

## Log

- L1 (2026-12-13) User: "Si dale, la foto de mi persona es: [photo]" after the proposal to start iteration 4 (family walking in the house, family walk, Raúl from photos).
- L2 (2026-12-13) User: "[photo] Aqui tienes una foto de referencia, Mi pareja 30 años, Mi hijo mayor 10 años, Mi hijo del medio 8 años y mi hija menor 6 años".
- L3 Routing: inline, sequential (T4 depends on T2/T3). Risk: none so far (no persisted data, no contracts).
- L4 T2: RED (missing module), then one failing formation test (followers settled 0.75 behind: catch-up speed below the leader's pace); fixed with a 3 m/s base catch-up. 96/96.
- L5 T3/T4 browser check at 1366x768: family inside (partner seated at the new far-side chair, kids playing on the rug); "Go for a walk" -> Raúl leads, family follows in single file along the sidewalk (partner, older son, middle son with red cap, daughter in lilac); moving cancels, Raúl stays where he is (no teleport back to the door) and the family returns inside. No page errors. 96/96 tests, build OK.
