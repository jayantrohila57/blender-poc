# Testing and coverage

## Commands

| Script | Purpose |
| ------ | ------- |
| `pnpm test` | Vitest unit/integration tests under `modules/**/*.test.ts` |
| `pnpm run test:coverage` | Same run with V8 coverage and **100%** thresholds on the included scope |
| `pnpm run test:e2e` | Playwright shell, canvas, keyboard, touch, and gamepad movement regressions (`e2e/`) |
| `pnpm run validate` | `typecheck` → `lint` → `test` → `test:coverage` → `build` |

Coverage HTML report: `coverage/index.html` after `test:coverage`.

## Included scope (100% thresholds)

All handwritten **testable game-domain** TypeScript in:

- `modules/voxel/`, `modules/world/`, `modules/player/`, `modules/scene/`, `modules/environment/`, `modules/physics/`

See `vitest.config.ts` for `coverage.include` / `coverage.exclude`.

## Documented exclusions

Each exclusion is intentional; we do not use blanket `modules/**` ignores or threshold overrides to hide gaps.

| Pattern | Reason |
| ------- | ------ |
| `**/*.test.ts` | Test sources |
| `**/*.types.ts` | Type-only modules (no executable statements) |
| `**/index.ts` | Public re-export barrels without logic |
| `**/components/**` | React/R3F scene composition; WebGL context and Drei lifecycle are not reliable in Node. Covered by `e2e/home-canvas.spec.ts` (canvas attaches) and manual GPU checks |
| `**/hooks/**` | R3F `useFrame` / Rapier step hooks; behaviour covered by colocated utils tests, movement-stability regressions, Rapier integration tests, and e2e smoke |
| `modules/shell/`, `modules/theme/` | App chrome and UI theme only (not game domain per `docs/environment.md`) |

## Browser / GPU limitations

- **Orthographic fitting and isometric rig** — math in `modules/scene/utils/scene-isometric-camera.ts` is unit-tested; pixel-perfect frustum on resize is not asserted in automated e2e.
- **Rapier in Node** — `player-physics-rapier.integration.test.ts` uses `@dimforge/rapier3d-compat` directly; full `@react-three/rapier` bridge runs in the browser.
- **Playwright** — confirms route, shell `main`, canvas mount, inspector-driven tile/movement state, settings input block, and theme toggle (`e2e/player-movement.spec.ts`); does not read WebGL pixels or assert Rapier poses.

Playwright output directories `test-results/` and `playwright-report/` are gitignored.

## Player input

Directional input architecture, adapter boundaries, and regression test map: `docs/player-input.md`.

## Defensive branches (instrumentation)

| Location | Reason |
| -------- | ------ |
| `player-compute-cube-roll-transform.ts` edge `cornerA` / `cornerB` guard | `localEdges` is a static valid table; guard retained for corrupt edits — marked `v8 ignore` |
| `player-gamepad-input.ts` `connected[0] ?? null` / sticky `find` `?? null` | Length / `some` checks make the null arm unreachable — marked `v8 ignore` |

## Registry defensive branches

`voxelValidate*Registry()` throw paths for corrupt **in-repo** data are exercised at module load. Invalid registry rows are not shipped; error branches exist for future edits. Optional explicit `visual.opacity` on blocks is supported by `voxelResolveBlockOpacity` but no current block sets it — behaviour covered via material defaults until a block uses the field.

## New features

Every new game-domain util, store action, validator, or registry rule needs colocated `*.test.ts` (see `.cursor/rules/testing.mdc`). Run `pnpm run validate` before opening a PR.