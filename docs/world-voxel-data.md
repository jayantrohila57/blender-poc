# World voxel data

`modules/world` owns **playfield layout** and a **renderer-independent voxel lattice** for editing or simulating block placement. It consumes block and face definitions from `@modules/voxel` only.

## Public API (`@modules/world`)

| Symbol | Role |
| ------ | ---- |
| `createWorldVoxelVolume` | Factory for the volume API (optional `WorldVoxelStorage` injection) |
| `createWorldSparseVoxelStorage` | Default in-memory sparse backend |
| `WorldVoxelVolume` | `getBlockId`, `placeBlock`, `replaceBlock`, `removeBlock`, `isOccupied`, `getNeighbors` |
| `WorldVoxelStorage` | Pluggable backend for future chunking |
| `WORLD_LAYOUT` | 20×20 m playfield metrics (unchanged) |

### Semantics

- Coordinates are **`VoxelCellCoord`** integers (`cellX`, `cellY`, `cellZ`), including negatives and non-zero `cellY`.
- Missing cells are **air**; air is **not** stored.
- `placeBlock` / `replaceBlock` with `air` clears the cell.
- Neighbours use **`voxelCellNeighbor`** and **`VOXEL_FACE_IDS`** from voxel (all six faces).

### Floor layer convention

- **`WORLD_FLOOR_CELL_Y`** is **`-1`**: floor cells occupy world **y ∈ [−1, 0]** with the **upper surface at y = 0**.
- The player cube centre stays at **y = 0.5** (`VOXEL_CUBE_BODY.cubeCenterHeightMeters`) on a flat floor.
- Horizontal **`tileX` / `tileZ`** align with **`cellX` / `cellZ`** for floor placement (`worldTileToFloorCellCoord`).

### Game session (Phase 07.1+)

| Symbol | Role |
| ------ | ---- |
| `worldInitGameSession` | Idempotent runtime init — seeded 20×20 floor (400 cells), spawn clearance |
| `worldPeekGameSession` / `worldGetGameSession` | Read the active session |
| `worldCreateIsolatedGameSession` | Tests / tooling — does not replace the global session |
| `WorldVoxelVolume.getRevision` / `subscribe` / `createSnapshot` | Change tracking; no-op writes do not bump revision |

Cell/world conversions live in `@modules/voxel` (`voxelCellToWorldPosition`, `voxelWorldToCellCoord`).

### Rendering (Phase 07.2)

- `worldBuildVoxelInstanceBatches(snapshot)` groups instances by material id + opacity.
- `SceneVoxelBlocks` renders `InstancedMesh` batches; updates only on volume revision changes.
- Decorative `SceneGroundPlane` is hidden when `hasVoxelFloor` (floor layer cells in the snapshot); grid overlay remains.

### Physics colliders (Phase 07.3)

- `worldBuildVoxelColliderDescriptors(snapshot)` emits fixed cuboids for collision-enabled blocks (skips air, water, etc.).
- `SceneVoxelColliderField` rebuilds Rapier cuboids on revision; fallback `WorldPhysicsPlayfield` ground is omitted when a voxel floor is present.
- Boundary walls use `worldDeriveBoundaryColliderLayout` at the playable tile outer footprint.

### Out of scope here

Voxel-aware roll validation (Phase 07.4), terrain generators, chunk streaming.

Tests: `modules/world/**/*.test.ts` via `pnpm test`.