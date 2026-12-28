# Cube

Voxel sandbox monorepo: **game** (playable), **lab** (developer scenarios), **library** (asset catalogue).

## Package manager

Use **[pnpm](https://pnpm.io/)** (see `packageManager` in root `package.json`).

```bash
corepack enable
pnpm install
pnpm dev:game    # http://localhost:3000
pnpm dev:lab     # http://localhost:3001
pnpm dev:library # http://localhost:3002
```

See **`docs/monorepo-architecture.md`** for layers, imports, and commands.

## Validation (no app builds)

```bash
pnpm run typecheck
pnpm run lint
pnpm run validate   # typecheck + biome check
```

Build one app at a time when ready: `pnpm run build:game`, `build:lab`, `build:library`.

## Adding UI components

```bash
pnpm dlx shadcn@latest add button -c apps/game
```

Components land in `packages/ui/src/components`.

## Imports

```tsx
import { Button } from "@workspace/ui/components/button"
import { LabShell } from "@modules/lab"
import { ShellPageClient } from "@features/app-shell"
```

## Project completion

**MVP: 75% (3/4)** · **Overall: 50% (4/8)** — milestone-based estimate, 2026-12-28.

MVP evidence: playable sandbox, shared game systems, and developer scenarios; level-specific runtime restrictions remain pending. Overall evidence: sandbox, architecture, scenario tooling, and asset catalogue. Remaining checkpoints: integrated level progression, broader content, performance/compatibility verification, and release readiness. See [architecture](docs/monorepo-architecture.md).

Milestones are equally weighted; this is an evidence-based scope snapshot, not a time estimate or certification of untested functionality.
