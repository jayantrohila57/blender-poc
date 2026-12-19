# Cube Library

The Library app (`apps/library`, port 3002) is a visual asset and design catalogue inspired by shadcn/ui and Storybook. It surfaces **production definitions** from `modules/` and shared UI from `features/` without duplicating gameplay behaviour.

## Layout (LIB.01)

| Layer | Responsibility |
| ----- | -------------- |
| `apps/library` | Routes, R3F preview hosts, shell wiring, search store |
| `@features/library` | Collapsible sidebar, breadcrumbs, grid/list, preview toolbar chrome |
| `@assets/catalogue` | Stable asset IDs, categories, production refs, preview metadata |
| `modules/voxel` | Authoritative block/material geometry and surface colours |

Navigation groups (World Assets, Game Assets, Presentation, Design System) are declared in `assets/catalogue/src/library-nav.ts`. Categories without registered entries are hidden automatically.

## Routes

| Path | Purpose |
| ---- | ------- |
| `/` | Redirects to `/c/blocks` |
| `/c/[category]` | Category grid/list with lazy 3D previews |
| `/asset/[assetId]` | Detail workspace (preview + inspector) |
| `/assets/[assetId]` | Legacy redirect to `/asset/…` |
| `/settings` | Theme and shell preferences |

## Asset registration (LIB.02)

1. Add or extend **production** data in the owning module (e.g. `voxel-block-registry.ts`).
2. Derive catalogue rows in `@assets/catalogue` — do not copy colours, sizes, or block literals.
3. Voxel blocks and materials are built in `asset-voxel-registry.ts` from `VOXEL_BLOCK_BY_ID` and `VOXEL_MATERIAL_BY_ID`.
4. Set `previewRenderer`, `productionRef`, and optional `properties` / `variants` on `AssetCatalogueEntry`.
5. Wire a preview host in `apps/library` when the renderer is not `voxel-block` / `voxel-material`.

Search and filtering: `assetCatalogueSearch(query, { category })`.

## Preview contracts (LIB.03)

`AssetPreviewRenderer` values describe how `LibraryAssetPreview` routes rendering:

| Renderer | Host | Status |
| -------- | ---- | ------ |
| `voxel-block` / `voxel-material` | `LibraryPreviewViewport` (R3F) | Implemented |
| `react-component` | Entry `Preview` component | UI stubs registered; previews TBD |
| `terrain-mesh`, `entity-mesh`, … | Future dedicated scenes | Contract only |

Shared viewport behaviour:

- Orthographic / perspective toggle, grid, orbit controls, reset, fullscreen (detail view).
- Compact cards: lazy mount, intersection observer, max four concurrent canvases.
- Preview property state is local to Library pages — never written to game stores.

## Phases

| Phase | Scope |
| ----- | ----- |
| **LIB.01–04** (current) | Shell, registry, voxel previews for all blocks/materials |
| LIB.05 | Terrain, vegetation, structures, environment presets |
| LIB.06 | Player, entities, abilities, animations, particles |
| LIB.07 | Presentation (lighting, weather, textures, audio) |
| LIB.08 | Design system live previews (UI components, features, HUD) |

See `architecture.md` for dependency boundaries and `preview-system.md` for R3F implementation notes.