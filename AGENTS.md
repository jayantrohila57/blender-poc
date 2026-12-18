<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Monorepo architecture

- **`packages/`** — adapters and library wrappers only; no app or game business logic. Must not import `modules/` or `apps/`.
- **`modules/`** — game and app domain: components, hooks, state (e.g. Zustand), types, behaviour. Must not import `apps/`.
- **`apps/`** — routing, layouts, config, thin module composition.
- Use public exports: `@workspace/*` package roots, `@modules/<name>` facades. No deep cross-module private imports.
- Scene/R3F game code belongs in **`modules/scene/`**; consume **`@workspace/three`** for Three/R3F/Drei, not direct `three` packages in modules.
- **Voxel metrics** (1 m cube, tile coords, face deltas, body height, boundary physics, tile math, block/material/face registries) live in **`modules/voxel/`** — import `@modules/voxel`; do not hardcode cube/tile sizes elsewhere.
- **World voxels:** sparse `WorldVoxelVolume` + `worldInitGameSession` in `modules/world` — see `docs/world-voxel-data.md` and `docs/world-integration-plan.md`; scene mesh / block colliders are Phase 07.2+.
- **Theme vs environment:** `modules/theme` = app shell light/dark/system only; game sky/lighting/fog/grid = `modules/environment` (`--game-*`, `docs/environment.md`); voxel mesh colours = `voxel-material-registry`.
- **Player input:** Device-neutral directional API in `@modules/player`; keyboard is an adapter only — see `docs/player-input.md`.
- **Unit tests:** Vitest at repo root (`pnpm test`, `pnpm run test:coverage`); colocate `*.test.ts` under `modules/**` (see `docs/voxel-foundation.md`, `docs/testing-coverage.md`). New game-domain logic must ship with tests; run `pnpm run validate` locally before merging.
- **Package manager:** `pnpm` (`pnpm-workspace.yaml`, `packageManager` pin). Use `workspace:*` for internal packages; do not use `npm`/`package-lock.json` in this repo.
- Follow `.cursor/rules/modular-architecture.mdc` and `.cursor/rules/voxel-architecture.mdc` for all new work.
