# Cube

Voxel sandbox monorepo: **game** is the sole active application. Shared developer scenarios, asset catalogue and gameplay registries remain available in modules and assets.

## Package manager

Use **[pnpm](https://pnpm.io/)** (see `packageManager` in root `package.json`).

```bash
corepack enable
pnpm install
pnpm dev:game    # http://localhost:3000
```

See **`docs/monorepo-architecture.md`** for layers, imports, and commands.

## Validation (no app builds)

```bash
pnpm run typecheck
pnpm run lint
pnpm run validate   # typecheck + biome check
```

Build the Game app when ready: `pnpm run build:game`.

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
