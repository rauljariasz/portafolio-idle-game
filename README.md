# Raúl Arias — Idle Dev

A personal portfolio disguised as an idle browser game. You play as Raúl, a software engineer: work, study, eat, sleep and go out with the family while keeping your needs bars up. His partner and three kids live in the house, wander around doing their own thing, and follow him in single file on the family walk. Studying unlocks random skills (and levels them up to 5), work and study earn career XP from Junior to Principal, and coins buy upgrades that show up in the house. The Quick CV shows the real CV at any time, and the real projects from it unlock as Raúl's career and skills grow.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm test` | Run the domain, application and persistence tests (Vitest) |
| `npm run typecheck` | Type-check the project |
| `npm run build` | Type-check and build for production |

## Controls

| Device | Move | Interact | Quick CV | Upgrades | Projects |
|---|---|---|---|---|---|
| Keyboard | `WASD` / arrows | `E`, `Space` or `Enter` near the PC, bookshelf, table, bed or door | `C` (`Esc` closes) | `U` (`Esc` closes) | `P` (`Esc` closes) |
| Touch | On-screen joystick | Tap the prompt | CV button | Upgrades button | Projects button |

Once started, an activity keeps running hands-free (and while you are away). Moving cancels it.

## Architecture

```
src/
  domain/          Pure game rules: needs, activities, skill rolls and levels, career, upgrades, project unlocks
  application/     Session resume with capped offline progress, persistence port
  infrastructure/  Versioned localStorage save repository (migrates older saves)
  content/         Real CV data and projects, and the in-game skill pool
  world/           Pure world layout, collisions, proximity interactions and family behavior
  ui/              React HUD, input (keyboard/joystick) and React Three Fiber scene
```

The scene is built from flat-shaded boxes and cones, seen through a LoL-style follow camera, and rendered at a low internal resolution, then upscaled with nearest-neighbor filtering for the pixel look. Progress is saved to `localStorage` every few seconds and when the tab is hidden.
