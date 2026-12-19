# Library architecture

## Dependency direction

```
packages/* ← features/library ← apps/library
assets/catalogue → modules/voxel (derive metadata only)
apps/library → assets/catalogue, modules/* (preview only), @workspace/three
```

`@features/library` must not import `@assets/catalogue` or `modules/`. The app passes navigation groups, titles, and preview slots.

## Shell

`LibraryShellLayout` reuses `ShellSidebarProviders` and `ShellInsetLayout` from the shared app shell, replacing the default left rail with `LibraryCatalogSidebar` (grouped nav, search, settings link).

Global sidebar search is stored in `apps/library/lib/library-search-store.ts` and filters category listings.

## Catalogue data

- **IDs:** `block:<voxelBlockId>`, `material:<voxelMaterialId>`, `ui:<feature>` — stable across routes (`encodeURIComponent` in URLs).
- **Production refs:** `AssetProductionRef` points at voxel or UI feature ids for traceability.
- **Voxel preview spec:** Serialized colour, opacity, and cube metrics from `VOXEL_UNIT` / `VOXEL_CUBE_BODY` at registration time so card renders do not import voxel at runtime in the assets package consumers beyond registration.

## Performance

- Grid cards use `LibraryPreviewLazyMount` + `library-preview-canvas-budget` (cap of four WebGL contexts).
- Detail page mounts one full interactive canvas.
- Legacy `/assets/*` URLs redirect without breaking bookmarks.