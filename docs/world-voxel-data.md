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
| `worldAttachGameSession` / `worldDetachGameSession` | Ref-counted canvas session (Strict Mode safe) |
| `worldResolveSessionSpawn` | Configured tile → validation → deterministic fallback → `resolvedTile` |
| `worldValidateSpawnTile` | Support, bounds, body/headroom, resting-height checks |
| `WorldGameSession.getSpawnState` | Refreshed when volume revision changes |
| `WorldGameSession.getSessionGeneration` | Bumps on each new session instance (remount identity) |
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
- `SceneVoxelColliderField` rebuilds Rapier cuboids on revision; `WorldPhysicsPlayfield` does not add a fallback ground collider (voxel floor only).
- Boundary walls use `worldDeriveBoundaryColliderLayout` at the playable tile outer footprint.

### Player rolls (Phase 07.4 / 07.4.1)

- `worldAcquireRollValidationContext(session)` caches snapshot lookups by revision; `worldCreateRollValidationContext` still pins data for an active roll.
- `worldAcquireActiveRollMutationLock` blocks volume writes during active rolls; `usePlayerCubeRoll` pins a snapshot after validation.
- Collision uses full OBB–AABB SAT (`world-query-oriented-cube-sat.ts`) plus geometric support contact (shared tolerances in `WORLD_PLAYER_ROLL_PHYSICS`).
- `playerValidateControlledRollPath` runs coarse segment seeds plus bounded adaptive swept subdivision (`player-validate-roll-path-swept.ts`).
- Playable limits use `worldDerivePlayableTileBounds` / `worldTileIsInsidePlayableBounds`.

**Collision limitations (no continuous guarantee):** roll path checks sample a finite set of orientations along each arc segment, with additional midpoint samples and bounded corner-displacement subdivision. Gaps can still remain between samples and inside cells for fast motion or grazing contacts; support detection uses footprint columns and shared tolerances, not a continuous sweep against mesh surfaces.

### Developer inspector (Phase 07.5)

Runtime panels (`WorldInspector`, `PlayerInspector`) read **authoritative session/volume revisions**, **scene sync snapshots** (mesh/collider batches), and **single-slot roll diagnostics** — no duplicate gameplay stores, no per-frame full-volume scans, and no unbounded validation history.

| Panel | Source |
| ----- | ------ |
| World session / voxels | `worldReadInspectorSnapshot` (volume metrics cached per revision) |
| Rendering / voxel physics counts | `gameVoxelInspectorDiagnostics` (published on volume revision via scene sync) |
| Boundary colliders, gravity, timestep | `worldDeriveBoundaryColliderCount`, `PHYSICS_WORLD`, `worldIsActiveRollMutationLocked` |
| Traversal / support | `playerReadTraversalInspectorSnapshot` + roll validation context cache |
| Last roll attempt | `playerPeekRollValidationDiagnostic` (duration, sampled poses, subdivisions) |

Estimated **voxel draw calls** in the inspector reflect instanced batching heuristics, not live WebGL or Three.js renderer statistics.

### Session load and reset (Phase 07.7)

| Symbol | Role |
| ------ | ---- |
| `WorldSessionDocument` / `WORLD_SESSION_DOCUMENT_VERSION` | Serializable v1 snapshot: layout, bounds, spawn tile, occupied cells |
| `worldValidateSessionDocument` | Strict schema validation with path-scoped issues |
| `worldSerializeSessionDocument` / `worldDeserializeSessionDocument` | Round-trip volume + spawn configuration |
| `worldSerializeDefaultSeededSessionDocument` | Canonical 20×20 grass-floor export |
| `worldResetSessionToSeededFixture` | Atomic reset to the default seeded playfield |
| `worldLoadSessionDocument` | Replace active session from JSON; rejects invalid data |
| `worldSerializeActiveSessionDocument` | Export the live session |
| `worldAttemptAtomicSessionReplacement` | Single entry for reset/load; roll-lock aware |
| `worldPeekSessionLifecycle` / `worldSubscribeSessionLifecycle` | `initializing` → `ready` and transient `loading` / `resetting` |
| `worldIsSessionGameplayBlocked` | Input gate during non-ready active phases |
| `playerResetForWorldSession` / `playerBindWorldSessionHooks` | Store + hook cleanup on replacement (preferences retained) |
| `WorldSessionControls` | Inspector reset / export / load JSON |

### Out of scope here

Climbing/jumping/falling, terrain generators, chunk streaming, block-editing UI.
