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

### Out of scope here

Chunking, meshing, Rapier colliders, terrain generators, and scene rendering. The live POC still uses layout bounds + player roll only; wiring a volume into the canvas is a later step.

Tests: `modules/world/**/*.test.ts` via `pnpm test`.