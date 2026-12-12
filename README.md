# Raúl Arias — Idle Dev

A personal portfolio disguised as an idle browser game. You play as Raúl, a software engineer: work, study, eat, sleep and go out with the family while keeping your needs bars up. Studying unlocks random skills; the Quick CV shows the real CV at any time.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm test` | Run the domain, application and persistence tests (Vitest) |
| `npm run typecheck` | Type-check the project |
| `npm run build` | Type-check and build for production |

Keyboard: `1`–`5` actions, `C` opens the Quick CV, `Esc` closes it.

## Architecture

```
src/
  domain/          Pure game rules: needs, activities, weighted skill roll
  application/     Session resume with capped offline progress, persistence port
  infrastructure/  Versioned localStorage save repository
  content/         Real CV data and the in-game skill pool
  ui/              React HUD + React Three Fiber scene (render adapter)
```

The scene is built from flat-shaded boxes and rendered at a low internal resolution, then upscaled with nearest-neighbor filtering for the pixel look. Progress is saved to `localStorage` every few seconds and when the tab is hidden.
