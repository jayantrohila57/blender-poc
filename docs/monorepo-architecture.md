# Monorepo architecture (Phase 08)

Authoritative overview of the Cube workspace layout, dependency boundaries, and day-to-day commands.

## Layers

```text
apps/          game | lab | library — Next.js composition only
features/      Reusable UI compositions (@features/*)
modules/       Game systems (@modules/*)
assets/        Shared visual asset definitions (@assets/*)
packages/      Adapters and toolchain (@workspace/*)
docs/
```

| Layer | May depend on |
| ----- | ------------- |
| **Apps** | Features, modules, assets, packages |
| **Features** | Features, packages |
| **Modules** | Modules, assets, packages only (no `@features/*`; inspector primitives live in `@workspace/ui/inspector`) |
| **Assets** | Assets, packages, modules (read-only registries for catalogue metadata) |
| **Packages** | Packages |

**Prohibited:** app→app imports, deep private cross-workspace paths, modules→apps.

**Imports:**

- `@workspace/*` — packages
- `@features/*` — feature packages (`features/<name>/`)
- `@modules/*` — game modules (`modules/<module>/`)
- `@assets/*` — asset workspaces (`assets/<name>/`)

## Applications

| App | Port | Role |
| --- | ---- | ---- |
| **game** | 3000 | Playable Cube; shell + scene inset; no Lab routes |
| **lab** | 3001 | Developer Lab: engine dashboard (`/`), playground (`/playground`), map (`/map`), system workspaces (`/w/[systemId]/[view]`) |
| **library** | 3002 | Asset catalogue (`@assets/catalogue`) and UI previews |

## Features (Atomic Design)

- **Atoms / molecules:** `packages/ui`
- **Organisms / templates:** `features/` — `app-shell`, `header`, `sidebar`, `workspace-layout`, `inspector`, `property-editor`
- **Game behaviour:** `modules/`
- **Routes:** `apps/`

Game-specific shell pieces remain in `modules/shell` (`ShellSceneInset`, `ShellSecondaryInspectors`, `ShellSettingsPage`).

## Lab registries

- **Scenarios:** `modules/lab/lab-scenario-registry.ts` (+ ext) — 36 scenarios; IDs and `manualVerification` unchanged.
- **System mapping:** `modules/lab/lab-scenario-system-associations.ts` — one canonical **primary** `LabSystemId` per scenario, optional **secondary** systems; integration scenarios stay in `LAB_INTEGRATION_SCENARIO_IDS`.
- **Systems:** `modules/lab/lab-system-registry.ts` — six categories, workspaces, scenario lists derived from associations.
- **Navigation:** `modules/lab/utils/lab-system-nav.ts` + `lab-scenario-sidebar.tsx`.

## Assets

- **Production entries:** `assets/catalogue/src/asset-production-registry.ts` — voxel block/material preview rows sourced from `@modules/voxel`.
- **Library metadata:** `assets/catalogue/src/asset-library-catalogue.ts` — browse categories and UI feature stubs for the Library app only.
- **Composition:** `asset-catalogue-registry.ts` merges production + library rows; Game does not depend on `@assets/catalogue`.

## Commands

```bash
pnpm dev              # all apps (Turbo parallel dev)
pnpm dev:game         # :3000
pnpm dev:lab          # :3001
pnpm dev:library      # :3002

pnpm run build        # game only (default)
pnpm run build:game   # --concurrency=1
pnpm run build:lab
pnpm run build:library
pnpm run build:all    # all three apps, strictly sequential (heavy)

pnpm run typecheck
pnpm run lint         # biome lint
pnpm run validate     # typecheck + biome (no app builds)
pnpm run validate:game   # + build:game only
```

### Static validation vs production builds

| Command | What it checks | What it does **not** catch |
| ------- | -------------- | -------------------------- |
| `pnpm run typecheck` | TypeScript across packages, modules, features, apps | Missing env vars, broken dynamic imports at runtime, CSS/asset graph |
| `pnpm run validate` | typecheck + Biome lint/format | Next.js route bundling, `next/image` remote patterns, R3F client boundaries |
| `pnpm run build:game` / `build:lab` / `build:library` | Full Next production compile for one app | Cross-app coupling (run all three sequentially before merge) |

Use **`validate` in CI loops**; treat **all three `build:*` scripts** as the merge gate for Phase 08.

## Adding new work

- **Game system:** new folder under `modules/<system>/`, facade `index.ts`, document in `lab-system-registry.ts` if it has Lab scenarios.
- **Feature:** new package under `features/<name>/` with `package.json` name `@features/<name>`; add to `CUBE_NEXT_TRANSPILE_PACKAGES` in `packages/next-config`.
- **Asset:** extend `assets/catalogue` registry; do not duplicate mesh/audio binaries in the Library app.

## Migration notes

- `apps/web` removed; replaced by `apps/game`, `apps/lab`, `apps/library`.
- Shell chrome extracted to `@features/*`; thin game shell in `modules/shell`.
- Inspector accordion / property rows live in `@features/inspector` and `@features/property-editor`.
## Shared game registry

`@assets/registry` is the common read-only catalogue for Game, Lab and Library. It references the authoritative domain registries for blocks/materials, biomes/terrain/structures, player movement phases/tuning, HP/EP/MP and regeneration, abilities, elements and status effects. `ASSET_CASE_REGISTRY` stores authored geometry cases as stable IDs. `GAME_LEVEL_REGISTRY` defines level configuration using selected IDs and attribute values; the default sandbox contains current capabilities. The Game route `/levels/[levelId]` resolves the registered profile and enforces optional movement and ability allowlists, initial/reset resource pools, base movement tuning, and allowed session blocks (including runtime placement and loaded volumes). Required gravity, landing and spawn/recovery phases remain available regardless of the movement selection. A registered biome supplies the flat fixture floor; full authored/generated terrain layouts are a separate extension. The Sandbox and Desert Training profiles are selectable from Game home; leaving a level restores unrestricted defaults.


`GAME_LIBRARY_ENTRIES` derives inspectable Library entries from these same definitions; taxonomy and category labels live in the shared catalogue. Game, showcase and thumbnails share the production mesh geometry, material and rendering configuration.
