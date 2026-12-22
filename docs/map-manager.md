# Map Manager

> Historical application notes: Standalone Lab and Library apps were removed on 2026-12-22. Their reusable modules, registries and asset definitions are retained; the former app routes are not active.

Standalone map domain in `modules/map`: top-down X/Z projection of the voxel world, Canvas 2D rendering, markers, and React UI (`MapMinimap`, `MapExpanded`). The authoritative world model remains `WorldVoxelVolume` on the active `WorldGameSession`; the map does not duplicate lattice data.

## Architecture

| Piece | Role |
| ----- | ---- |
| `mapCreateManager` | Session binding, terrain cache, markers, render orchestration |
| `mapSampleTile` | Per-tile terrain classification via `getSolidTops` + block registries |
| `mapCreateTerrainCache` | Revision-aware cell cache; invalidated on session bind / volume revision |
| `mapCreateMarkerRegistry` | Extensible marker CRUD (demo/gameplay registers types; map does not implement objectives) |
| `mapRenderToCanvas` | Terrain, grid, markers, player arrow, camera footprint overlay |
| `MapManagerProvider` | React lifecycle + `dispose()` |

## Coordinate conventions

- **North-up**: screen up = decreasing world `tileZ` (−Z), matching isometric `up` input (`playerIsometricCardinalToTileDelta`).
- **East**: increasing `tileX` (+X) to the right.
- One map cell = one horizontal tile index (`VoxelTileCoord`).
- World ↔ tile uses `@modules/voxel` (`voxelWorldToTilePosition`, `VOXEL_UNIT`).

## Public API (facade)

Import from `@modules/map` only.

- **Manager**: `mapCreateManager`, `useMapManager`, `MapManagerProvider`
- **Markers**: `mapCreateMarkerRegistry`, `MapManager.registerMarker` / `updateMarker` / `removeMarker` / `listMarkers`
- **Hooks**: `useMapSessionSync`, `useMapPlayerTracking`, `useMapCameraViewport`, `useMapRenderLoop`
- **Components**: `MapMinimap`, `MapExpanded`, `MapLabShell`

Configuration defaults: `MAP_CONFIGURATION_DEFAULT` (coverage 20×20, grid opacity, elevation shading, zoom limits, layer visibility, update interval).

## Rendering

- **Coverage mode**: **20×20** or **40×40** tiles centered on the player (minimap uses map UI prefs; expanded map can pan).
- **Fit mode**: world-centered viewport from `WorldPlayableTileBounds` via `mapViewportFitFromPlayableBounds` (odd tile span, padding, adaptive `pixelsPerTile`); recomputed each render when session/bounds/volume revision change.
- Terrain colours from `worldResolveBlockInstanceAppearance` / voxel material `surfaceColor`.
- Kinds: `solid`, `water`, `path` (wood), `void`, `unloaded` (chunk not loaded), `gap` (stacked surfaces).
- Elevation shading darkens/lightens relative to the player tile height.
- Optional grid, cardinal **N** label, player triangle, marker glyphs, axis-aligned camera rectangle.

## Performance & lifecycle

- Terrain is sampled only for visible tiles each frame; results are cached per tile key until volume revision or session rebind.
- Player pose and markers update independently of terrain invalidation.
- Unloaded chunks surface as `unloaded` without forcing `setChunkLoaded`.
- `useMapSessionSync` listens to `worldSubscribeActiveGameSession` and volume `subscribe` for revisions.
- Map pointer handlers call `playerSetInputBlocked` so pan/zoom does not steer the cube.

## Integration

1. Wrap UI with `MapManagerProvider`.
2. Call `useMapSessionSync()` once near the game canvas (or call `manager.bindSession` yourself).
3. Render `MapMinimap` / `MapExpanded`, or drive `manager.render` manually.
4. Register gameplay markers via `registerMarker` (types are data-only).

### Integration requirements (not in facades today)

- **`useSceneViewStore`** (camera zoom) lives at `@modules/scene/stores/scene-view-store` and is not re-exported from `@modules/scene`. Map uses it for the camera footprint overlay. **Suggested follow-up:** export a read-only hook from `modules/scene/index.ts` to avoid deep imports.
- **Marker picking** on the expanded map is limited to diagnostics text; hit-testing API can be added in a later phase.

## Gameplay viewport (Developer Lab)

`LabViewport` composes `MapManagerProvider`, `MapGameplayViewportShell` (session + world marker sync), and `MapViewportOverlay` (top-right minimap, compass, expand, visibility, 20²/40²). Preferences persist under `cube.map.ui.preferences`.

**Minimap sizing:** `MapMinimap` measures its square container (`aspect-square`, clamp width in overlay) with `ResizeObserver`, then sets `pixelsPerTile` via `mapPixelsPerTileForBoxSize(boxPx, coverage)` so the full coverage footprint fills the canvas at both 20 and 40 tile presets. Canvas backing store is updated in `map-manager` render using device pixel ratio.

**Presentation:** `map-canvas-renderer` draws terrain fills with elevation shading, **cell-edge** strokes (not full grid), hazard/water/gap semantics from `map-sample-tile`, prominent player wedge, typed marker glyphs, and compact cardinals. Use **Fit** in the overlay for small layouts; enable debug overlays via map UI preferences (`showDebugOverlays`) for grid, camera rect, and marker icon labels.

## Map Lab

Route: **`/map`** in **`apps/lab`** (`apps/lab/app/map/`). Does not modify `modules/lab/lab-scenario-registry.ts`.

Scenarios exercise flat terrain, stairs, gaps/bridge, water/materials, negative coordinates + partial chunk load, dynamic voxel edits, marker types, coverage sizes, pan/zoom/recenter, and session reset.

## Known limitations

- Camera outline is an **axis-aligned X/Z approximation** of the orthographic isometric frustum, not the projected ground diamond.
- No fog of war, routing, multiplayer blips, underground layers, or objective systems.
- No automated tests in this phase (per task scope).

## Diagnostics

`MapDiagnostics` from `manager.render`: sampled cell count, visible markers, cache hits/misses, render duration, `worldRevision`, `sessionGeneration`, last cache invalidation reason.