# Shell layout

The app frame is fixed; only the **center inset** swaps content.

```text
┌─────────────┬──────────────────────────┬─────────────┐
│ Left        │ Header (future chrome)   │ Right       │
│ sidebar     ├──────────────────────────┤ sidebar     │
│ (future)    │ Inset: children          │ (inspectors)│
│             ├──────────────────────────┤             │
│             │ Footer (future chrome)   │             │
└─────────────┴──────────────────────────┴─────────────┘
```

Sidebars use the **default** shadcn `sidebar` variant (full-height, square — no inset rounding). `SHELL_CHROME_*_ROW_CLASS` keeps sidebar header/footer the same height as the center header (`h-12`) and footer (`h-10`).

## Composition

| Layer | Responsibility |
| ----- | -------------- |
| `ShellAppLayout` | Sidebars + `ShellInsetLayout` |
| `ShellInsetLayout` | Header, **children**, footer |
| `children` | One main view at a time (game canvas, settings, tutorial, …) |

**Apps** compose `@features/app-shell` and choose inset children — e.g. `apps/game` mounts `ShellSceneInset` from `modules/shell`. Settings orchestration stays in `modules/shell`; chrome lives in `features/`.

## Types

`ShellInsetViewId` in `modules/shell/shell.types.ts` names planned inset views for routing or store-driven switches later.