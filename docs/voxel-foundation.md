# Voxel foundation

The game world is built from **1 m unit cubes** on a horizontal tile grid. `modules/voxel` centralizes every shared measurement and conversion so player, scene, and world stay aligned.

## Public API (`@modules/voxel`)

- **Types:** `VoxelTileCoord`, `VoxelWorldPosition`, `VoxelTileDelta`
- **Units:** `VOXEL_UNIT` — `cubeFootprintMeters`, `tileSizeMeters` (both 1)
- **Body:** `VOXEL_CUBE_BODY` — half extent, centre height on ground, roll distance
- **Faces:** `VOXEL_FACE_POSITIVE_X` … `VOXEL_HORIZONTAL_FACE_DELTAS` (rook steps)
- **Materials:** `VOXEL_MATERIAL_ROLE`, `surfaceColor` on registry entries (not app theme)
- **Physics:** `VOXEL_BOUNDARY_PHYSICS` — floor/wall collider thickness, friction, restitution
- **Math:** `voxelTileToWorldPosition`, `voxelWorldToTilePosition`, `voxelLerpWorldPosition`, …
- **Faces (3D):** `VoxelFaceId`, `VOXEL_FACE_BY_ID`, `voxelCellNeighbor`, reciprocal ±X/±Y/±Z mappings
- **Materials:** `VoxelMaterialId`, `VOXEL_MATERIAL_BY_ID` — opacity defaults; optional `sceneMaterialRole` for theme (unchanged today)
- **Block types:** `VoxelBlockId`, `VOXEL_BLOCK_BY_ID` — air, grass, dirt, stone, wood, leaves, water, glass with visual / physical / behaviour fields

Registries self-validate on load and are covered by `modules/voxel/**/*.test.ts` (run `pnpm test` from repo root).

## What stays outside voxel

| Module | Owns |
| ------ | ---- |
| `world` | `WORLD_LAYOUT` (20×20 m playfield), playable tile bounds, boundary collider positions, **sparse `WorldVoxelVolume`** (see `docs/world-voxel-data.md`) |
| `player` | Movement speed, input, roll animation, Zustand store |
| `scene` | Camera, meshes, grid rendering, canvas shell |
| `physics` | Rapier `Physics` provider and gravity |
| `theme` | App light/dark/system for UI shell only |
| `environment` | Game `--game-*` tokens, daytime profile (`docs/environment.md`) |

Player types (`PlayerPosition`, `PlayerTilePosition`) are aliases of voxel position types for the player domain.