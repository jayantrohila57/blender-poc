# Asset showcase architecture

> Historical application notes: Standalone Lab and Library apps were removed on 2026-12-22. Their reusable modules, registries and asset definitions are retained; the former app routes are not active.

The Library asset detail view uses `@assets/showcase` for registry-driven preview modes. Game rendering stays in `@modules/scene` and `@modules/world`; the showcase layer owns contracts, scene presets, statistics, and capability resolution.

## Dimensions

| Dimension | Location | Notes |
| --- | --- | --- |
| Asset | `assets/catalogue` production entries | Stable `block:` / `material:` IDs |
| Mode / variant | `assets/showcase/registry` | Typed IDs, scene preset mapping |
| Condition | `assets/showcase/conditions` | Lighting and weather presets |
| Camera / grid | URL + workspace state | Independent from scene generation |
| Statistics | `assets/showcase/statistics` | Derived from generated `WorldVoxelVolume` |
| UI | `apps/library/components/showcase` | Square viewport, tabs, configuration |

## Scene presets

Reusable builders in `assets/showcase/src/scenes/showcase-scene-builders.ts` place blocks into a sparse `WorldVoxelVolume`. Presets are shared across materials (grass patch and stone patch use the same patch algorithm with different primary blocks).

Meshing uses production `sceneChunkBuildMeshes` via `showcaseBuildRenderState`.

## Registry

`SHOWCASE_REGISTRY` is built from `ASSET_PRODUCTION_ENTRIES`. Materials without `surfaceColor` are skipped. Block entries inherit modes from their visual material.

## URL parameters

`mode`, `variant`, `camera`, `lighting`, `weather`, `gridSize`, `grid` (0/1), and `opacity` sync to the address bar. Camera zoom is viewport-local only.

## Availability

All catalogue block and material preview entries with surface colour receive a showcase definition. UI catalogue entries keep specialized non-voxel layouts.
## Audit changes in progress

The viewport grid size is independent of the scene size. Opacity applies to batches using the selected material, so blocks sharing that material are affected together. Scene statistics count occupied cells, unique occupied horizontal coordinates and faces adjacent to air. The two catalogue materials without a matching voxel block are shown as unavailable instead of exposing an invalid showcase. See `showcase-verification-matrix.md` for the manual audit status.


The Library preview uses the production isometric camera angles, default game zoom, 20 m grid, daytime lighting and renderer settings. Game scale resets to the shared baseline; Fit asset is an optional close inspection view. Grid size controls the reference grid only, not the scene. A wide viewport and side inspector keep the production property groups visible.

## Shared playable case registry

`ASSET_CASE_REGISTRY` is generated once from the shared asset definitions and authored mode/variant presets. Stable IDs combine asset, mode and variant. Library previews and Game/Lab playable cases both call `assetCaseBuildVolume` (Game/Lab through `assetCaseBuildPlayable`). The latter adds only a separate grass entry platform and publishes the same registered cells into the production world session. Camera/lighting/opacity remain presentation settings; they never alter gameplay block definitions. Links from each showcase let you open the exact case in Lab or Game. The production voxel registry remains authoritative for materials and physics.
