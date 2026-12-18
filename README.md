# shadcn/ui monorepo template

This is a Next.js monorepo template with shadcn/ui.

## Package manager

Use **[pnpm](https://pnpm.io/)** (see `packageManager` in root `package.json`). From the repo root:

```bash
corepack enable
pnpm install
pnpm dev
```

## Adding components

To add components to your app, run the following command at the root of your `web` app:

```bash
pnpm dlx shadcn@latest add button -c apps/web
```

This will place the ui components in the `packages/ui/src/components` directory.

## Using components

To use the components in your app, import them from the `ui` package.

```tsx
import { Button } from "@workspace/ui/components/button"
```
