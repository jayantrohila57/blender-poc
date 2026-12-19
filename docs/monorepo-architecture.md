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
| **Modules** | Modules, assets, packages; presentational `@features/*` for inspector/layout primitives only |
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
- **Systems:** `modules/lab/lab-system-registry.ts` — six categories, workspaces, scenario mapping.
- **Navigation:** `modules/lab/utils/lab-system-nav.ts` + `lab-scenario-sidebar.tsx`.

## Assets

- **Catalogue:** `assets/catalogue` — typed entries, categories, variants/properties contracts.
- Production voxel definitions stay in `modules/voxel`; catalogue references them for Library previews.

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

## Adding new work

- **Game system:** new folder under `modules/<system>/`, facade `index.ts`, document in `lab-system-registry.ts` if it has Lab scenarios.
- **Feature:** new package under `features/<name>/` with `package.json` name `@features/<name>`; add to `CUBE_NEXT_TRANSPILE_PACKAGES` in `packages/next-config`.
- **Asset:** extend `assets/catalogue` registry; do not duplicate mesh/audio binaries in the Library app.

## Migration notes

- `apps/web` removed; replaced by `apps/game`, `apps/lab`, `apps/library`.
- Shell chrome extracted to `@features/*`; thin game shell in `modules/shell`.
- Inspector accordion / property rows live in `@features/inspector` and `@features/property-editor`.