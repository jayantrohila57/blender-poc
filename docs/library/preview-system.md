# Library preview system

## Entry point

`LibraryAssetPreview` (`apps/library/components/library-preview/library-asset-preview.tsx`) selects a host from `entry.previewRenderer`.

## Voxel previews

`LibraryPreviewViewport` wraps `@workspace/three` `Canvas` with:

- `LibraryVoxelCube` — unit box at `centerHeightMeters`, `meshLambertMaterial` using catalogue colour/opacity.
- `Grid` (Drei) sized from `footprintMeters`.
- `OrbitControls` — pan/zoom disabled in compact mode; optional auto-rotate on cards.
- `LibraryPreviewToolbar` — grid, projection, reset, fullscreen on detail views.

Scene options live in component state (`library-preview.types.ts`), isolated from game/environment stores.

## Extending

To add a new renderer:

1. Extend `AssetPreviewRenderer` in `asset-catalogue.types.ts`.
2. Register entries with `productionRef` and metadata.
3. Add a branch in `LibraryAssetPreview` (or a small registry map in the app).
4. Prefer lazy mounting and the canvas budget for any WebGL thumbnail.

React UI previews should use `previewRenderer: "react-component"` and an entry-level `Preview` component accepting `AssetCataloguePreviewProps`.