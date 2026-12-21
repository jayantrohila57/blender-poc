# Game environment (`modules/environment`)

Application **theme** (light / dark / system) affects UI chrome only. The **game environment** uses namespaced `--game-*` CSS variables and TypeScript profiles under `modules/environment`.

## `--game-*` tokens (`ENVIRONMENT_GAME_CSS_VAR`)

| Token | Purpose |
| ----- | ------- |
| `--game-canvas-background` | WebGL clear colour |
| `--game-ambient-light` / `--game-ambient-light-intensity` | Ambient fill |
| `--game-directional-light` / `--game-directional-light-intensity` | Key light |
| `--game-fog` / `--game-fog-density` | Atmospheric fog (density `0` = off) |
| `--game-grid` | Development grid lines |
| `--game-selection` | Selection outlines (reserved) |

Defaults live in `ENVIRONMENT_DAYTIME_DEFAULT` and `:root` in `globals.css`. They are **not** redefined under `.dark`.

## Lighting configuration

Colours come from `--game-*` tokens; rig settings live in `ENVIRONMENT_LIGHTING_DAYTIME_DEFAULT` (position, shadow map size, shadow toggle). `environmentResolveLighting(tokens)` merges both for `SceneEnvironmentLighting`.

## Rendering configuration

`SCENE_RENDERING_CONFIGURATION` in `modules/scene` owns antialiasing, tone mapping, DOF, bloom, SSAO, and quality caps. Post effects default **off**; DOF is designed to keep the player and playable tile radius sharp when enabled later.

## API

- `EnvironmentGameTokensProvider` — applies default `--game-*` vars on `documentElement`
- `environmentResolveActiveTokens()` — read active tokens for the canvas store
- `environmentResolveLighting` — merge token colours with `ENVIRONMENT_LIGHTING_DAYTIME_DEFAULT`
- `environment-compose-profile` — hook for time-of-day, weather, season, and biome modifiers (visual tokens)
- **Procedural worlds** — biome registry, terrain, structures, water: see [`docs/environment-manager.md`](./environment-manager.md) and `/lab/environment`
- `SCENE_CAMERA_CONFIGURATION` / `SCENE_RENDERING_CONFIGURATION` — scene camera zoom + GL/post settings (see `modules/scene`)

## Voxel surfaces

Block/material **colours** stay in `voxel-material-registry` (`surfaceColor`). Environment tokens cover sky, lighting, fog, and dev overlays — not mesh albedos.

See also `docs/scene-world-appearance.md` (deprecated; use this doc).