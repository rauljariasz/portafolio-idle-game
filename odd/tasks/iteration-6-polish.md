# Iteration 6 — Polish and deploy

Objective: make the portfolio ready for first-time visitors and recruiters, robust on any device, and deployable.
Branch: `feat/iteration-6-polish` (stacked on `feat/iteration-5-projects`) · Delivery: ask-on-risk · Test runner: Vitest (`npm test`).

## Specs

- S1. Scope from the revised plan: "6 = pulido y deploy". Authorization: "Si dale con la ultima iteración".
- S2. Welcome (assumption): a fresh game shows a short intro (who Raúl is, how to play, what unlocks) with "Start playing" and "Open the CV" actions. Returning players with a save do not see it.
- S3. No-3D fallback (assumption): if WebGL is unavailable or the scene crashes, the page still works: a message explains it and the CV, projects and upgrades stay usable.
- S4. Mobile (assumption): the status panel can be collapsed to a compact strip on small screens so the world is visible.
- S5. Sharing (assumption): Open Graph / Twitter meta tags and a preview image so a shared link shows a card.
- S6. Deploy: publishing needs explicit user authorization of destination and account; prepare the build and ask before any push or deploy.

## Tasks

- [x] T1 [S2] Welcome intro on fresh games — inline
- [x] T2 [S3] WebGL detection + scene error boundary fallback — inline
- [x] T3 [S4] Collapsible status panel on mobile — inline
- [x] T4 [S5] Meta tags + preview image — inline
- [ ] T5 [S6] Deploy (blocked on user's choice of destination) — inline

## Log

- L1 (2026-12-13) User: "Si dale con la ultima iteración" after the proposal "¿Vamos con la iteración 6, el pulido y el deploy?".
- L2 Routing: inline, sequential. Risk: none for T1–T4; T5 is delivery (item 5) and outward-facing: needs explicit authorization.
- L3 T1–T4 browser checks: fresh game shows the intro; "Just show me the CV" opens the CV; after a save, reload shows no intro. 390x844: status collapsed by default (name, activity, needs). getContext forced to null: no canvas, fallback message, P still opens projects, no page errors. Preview image public/og-image.png (1200x630, family walk) + OG/Twitter tags; og:image must become absolute once the deploy origin is known.
- L4 (2026-12-13) User chose "GitHub Pages" for the deploy. No deploy CLI installed, no git remote yet.
- L5 T5 prep: BASE_PATH/SITE_URL read via loadEnv in vite.config.ts (no @types/node), __SITE_URL__ injected into og:url/og:image; .github/workflows/deploy.yml (configure-pages base_path/base_url, npm ci, test, build, upload, deploy). Checked a /portfolio/ build served by vite preview: no failed requests, no page errors, both fonts loaded. Pending: user creates the repo, enables Pages (GitHub Actions), and authorizes merging into main and pushing.
