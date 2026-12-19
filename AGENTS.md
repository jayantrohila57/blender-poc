<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Monorepo architecture

See **`docs/monorepo-architecture.md`** for the full Phase 08 layout.

- **`apps/`** — `game` (3000), `lab` (3001), `library` (3002); routing and thin composition only.
- **`features/`** — reusable UI (`@features/*`): shell, inspector, property-editor, etc.
- **`assets/`** — shared asset catalogue definitions (`@assets/catalogue`).
- **`packages/`** — adapters and library wrappers only; no app or game business logic. Must not import `modules/` or `apps/`.
- **`modules/`** — game systems; must not import `apps/`.
- Use public exports: `@workspace/*`, `@features/*`, `@modules/<name>`, `@assets/*`. No deep cross-workspace private imports.
- Scene/R3F game code belongs in **`modules/scene/`**; consume **`@workspace/three`** for Three/R3F/Drei, not direct `three` packages in modules.
- **Voxel metrics** (1 m cube, tile coords, face deltas, body height, boundary physics, tile math, block/material/face registries) live in **`modules/voxel/`** — import `@modules/voxel`; do not hardcode cube/tile sizes elsewhere.
- **World voxels:** sparse `WorldVoxelVolume` + `worldInitGameSession` in `modules/world` — see `docs/world-voxel-data.md` and `docs/world-integration-plan.md`; scene mesh / block colliders are Phase 07.2+.
- **Theme vs environment:** `modules/theme` = app shell light/dark/system only; game sky/lighting/fog/grid = `modules/environment` (`--game-*`, `docs/environment.md`); voxel mesh colours = `voxel-material-registry`.
- **Player input:** Device-neutral directional API in `@modules/player`; keyboard is an adapter only — see `docs/player-input.md`.
- Run `pnpm run validate` before merging (`typecheck` + Biome). Build **one app at a time**: `pnpm run build:game`, `build:lab`, or `build:library` (never parallel app builds on constrained hardware).
- **Package manager:** `pnpm` (`pnpm-workspace.yaml`, `packageManager` pin). Use `workspace:*` for internal packages; do not use `npm`/`package-lock.json` in this repo.
- Follow `.cursor/rules/modular-architecture.mdc` and `.cursor/rules/voxel-architecture.mdc` for all new work.
