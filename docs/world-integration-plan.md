# Phase 07 — World and Voxel Integration Plan

Plan for wiring `WorldVoxelVolume` into rendering, physics, and player movement.

**Historical plan.** The player mechanics update supersedes the sampled roll, mutation lock and mixed dynamic/kinematic handoff described below. The current architecture is documented in [player motion and support](./player-gravity-support.md), [input](./player-input.md) and [world voxel data](./world-voxel-data.md).

Related references: [`docs/voxel-foundation.md`](./voxel-foundation.md), [`docs/world-voxel-data.md`](./world-voxel-data.md), [`docs/environment.md`](./environment.md).

---

## Phase 07.0 — Architecture audit (complete)

**Status:** Complete (this document and [`docs/world-voxel-data.md`](./world-voxel-data.md) baseline).

Sections **1–5** and **3** (gaps) describe the audited pre-integration architecture. Sections **6–11** retain the **Phase 07.1–07.8** implementation sequence.

---

## 1. Goals

1. Make **`WorldVoxelVolume`** the **single authoritative** representation of placed blocks (sparse lattice).
2. **Derive** visible meshes and Rapier colliders from that volume—no parallel block maps in `scene` or `physics`.
3. Preserve **`modules/voxel`** as the metric and registry foundation; preserve **`WORLD_LAYOUT`** as the playfield envelope until layout itself becomes data-driven.
4. Keep module boundaries: `world` owns data and layout; `scene` renders; `physics` wraps Rapier; `player` consumes world queries for movement rules.

---

## 2. Current architecture

### 2.1 Module dependency graph (today)

```mermaid
flowchart TB
  subgraph packages
    three["@workspace/three"]
  end
  voxel["modules/voxel"]
  world["modules/world"]
  physics["modules/physics"]
  environment["modules/environment"]
  player["modules/player"]
  scene["modules/scene"]
  world --> voxel
  player --> voxel
  player --> world
  player --> physics
  scene --> voxel
  scene --> world
  scene --> physics
  scene --> environment
  scene --> player
  physics --> three
  world --> three
  scene --> three
```

**Notable cross-module couplings**

| From | To | What |
| ---- | -- | ---- |
| `scene` | `player` | `PLAYER_WORLD` in `scene.constants.ts`; camera focus reads `usePlayerStore` (`scene-viewport-focus.ts`) |
| `scene` | `world` | `WorldPhysicsPlayfield`, `WORLD_LAYOUT` via `SCENE_CANVAS_LAYOUT` |
| `player` | `world` | `worldCanApplyTileDelta`, `WORLD_LAYOUT` in roll validation |
| `world` | — | **No** `WorldVoxelVolume` instance in runtime / React tree |

`world` does **not** import `player` or `scene` (correct).

### 2.2 Coordinate systems

Three related spaces exist; only two are fully bridged in code today.

| Space | Type / API | Origin & axes | Used by |
| ----- | ---------- | ------------- | ------- |
| **Tile** | `VoxelTileCoord` `{ tileX, tileZ }` | Horizontal grid; centre at `(tileX + 0.5, y, tileZ + 0.5) * tileSize` via `voxelTileToWorldPosition` | Player store, roll stepping, playable bounds |
| **World (metres)** | `VoxelWorldPosition` `{ x, y, z }` | Ground plane at **y = 0**; cube centre at `VOXEL_CUBE_BODY.cubeCenterHeightMeters` (0.5 m for 1 m cells) | Rapier poses, camera focus, roll animation |
| **Cell** | `VoxelCellCoord` `{ cellX, cellY, cellZ }` | Integer lattice for **sparse voxels**; supports negative indices and arbitrary `cellY` | `WorldVoxelVolume` only |

**Tile ↔ world** — implemented in `modules/voxel/utils/voxel-tile-world-coordinates.ts`:

- `tileSizeMeters` and `cubeFootprintMeters` come from `VOXEL_UNIT` (1 m).
- `voxelWorldToTilePosition` uses `floor(x / tileSize)` (and z).

**Cell ↔ world** — implemented in Phase 07.1 (`voxelCellToWorldPosition`, `voxelWorldToCellCoord` in `@modules/voxel`):

- One unit cell occupies world `[cellX, cellX + 1] × [cellY, cellY + 1] × [cellZ, cellZ + 1]` in metres.
- Block **mesh centre**: `(cellX + 0.5, cellY + 0.5, cellZ + 0.5)`.
- **Floor layer:** **`cellY = -1`** (`WORLD_FLOOR_CELL_Y`) — cell spans **y ∈ [−1, 0]** with **upper surface at y = 0**.
- **Player resting centre** remains **y = 0.5** on that surface (`VOXEL_CUBE_BODY.cubeCenterHeightMeters`).
- Horizontal **tile** indices match **cellX / cellZ** for floor cells (`worldTileToFloorCellCoord`). Spawn body clearance uses **`cellY = 0`** (`worldTileToSpawnBodyCellCoord`) and must stay **air**.

**Playable tiles** for the default 20×20 m field: `worldDerivePlayableTileBounds()` yields centre indices **−10…9** on both axes (initial tile `(0, 0)` → world centre `(0.5, 0.5, 0.5)` m).

### 2.3 What each module owns today

#### `modules/voxel`

- **Metrics:** `VOXEL_UNIT`, `VOXEL_CUBE_BODY`, `VOXEL_BOUNDARY_PHYSICS`, face deltas, tile/world math.
- **Registries:** blocks (`physical.collision`, `visual.materialId`), materials (`surfaceColor`, opacity), faces (`voxelCellNeighbor`).
- **No React, no Rapier, no volume state.**

#### `modules/world`

| Asset | Status |
| ----- | ------ |
| `WORLD_LAYOUT` | 20×20 m playfield, 1 m tiles, grid visibility |
| `worldDerivePlayableTileBounds` / `worldCanApplyTileDelta` | Tile index limits for cube **centre** inside footprint |
| `worldDeriveBoundaryColliderLayout` | Floor + four walls (Rapier cuboids) |
| `createWorldVoxelVolume` / `worldInitGameSession` | Runtime session + seeded floor (07.1); still **no scene meshes or block colliders** |
| `WorldInspector` | Reads **layout** snapshot only—not voxel counts |
| `WorldPhysicsPlayfield` | Boundary colliders only |

`WorldVoxelStorage` supports `readBlock` / `writeBlock` / `clearBlock` only—**no iteration**, **no change events**.

#### `modules/scene`

Runtime stack in `scene-game-canvas-view.tsx`:

1. `ScenePhysicsProvider` (`modules/physics`)
2. `SceneWorldRig` (passthrough fragment)
3. `WorldPhysicsPlayfield` — boundary colliders
4. `SceneGroundPlane` — single `planeGeometry` sized from `WORLD_LAYOUT.widthMeters` (square plane, not depth-aware mesh)
5. `SceneGroundGrid` — line overlay from `WORLD_LAYOUT`
6. `ScenePlayer` — 1 m `boxGeometry`, Lambert material colour from `VOXEL_MATERIAL_ROLE.playerCube`

There is **no** voxel meshing, instancing, or block scene graph.

#### `modules/physics`

- `PHYSICS_WORLD` gravity and fixed timestep.
- `ScenePhysicsProvider` → `@workspace/three` `Physics` wrapper only.

#### `modules/player`

- **Logical grid:** Zustand `tilePosition` + `position`; rolls move one rook step via `voxelAddTileDelta` / isometric facing map.
- **Bounds:** `worldCanApplyTileDelta` before roll starts (`player-use-cube-roll.ts`).
- **Kinematics:** `playerValidateControlledRollPath` samples roll arc; enforces **flat ground** `GROUND_Y = 0` and **axis-aligned playfield** extents from `WORLD_LAYOUT` (duplicated math vs `worldDerivePlayableTileBounds`, not shared with voxels).
- **Physics:** Dynamic `RigidBody` + cuboid collider; controlled roll drives kinematic poses then handoff.

Player does **not** query `WorldVoxelVolume` for obstacles, steps, or drops.

#### Materials (rendering)

- **Gameplay mesh colours:** `voxel-material-registry` → `voxelResolveSurfaceColorForRole` / `voxelResolveMaterialSurfaceColor` (used for ground fill and player cube).
- **Shell / sky / grid overlay:** `modules/environment` (`--game-*`); independent of block IDs.

---

## 3. Identified gaps

| # | Gap | Impact |
| - | --- | ------ |
| G1 | No runtime **`WorldVoxelVolume` singleton** or provider | Scene and physics cannot share authoritative data |
| G2 | Storage has **no enumeration** / subscription | Cannot mesh or rebuild colliders efficiently |
| G3 | **Cell ↔ world** conversions missing | Cannot place meshes or colliders at cell positions |
| G4 | Ground is **decorative plane** + boundary physics; **not** voxel-backed | Visual/physical mismatch if blocks are added |
| G5 | **No per-block Rapier colliders** | `voxelGetBlockDefinition().physical.collision` unused |
| G6 | Roll validation assumes **infinite flat floor** at y = 0 | Cannot climb, fall, or bump voxel edges |
| G7 | `player-validate-roll-path` duplicates **playfield AABB** vs `worldDerivePlayableTileBounds` | Drift risk when layout changes |
| G8 | `SceneGroundPlane` uses `widthMeters` for both plane axes | Depth is `WORLD_LAYOUT.depthMeters` in constants but plane is square (`groundSizeMeters` only) |
| G9 | `player-use-cube-roll` imports **`@modules/world/utils/...`** deep path | Should use `@modules/world` facade per architecture rules |
| G10 | `scene.constants` imports **`PLAYER_WORLD`** from `@modules/player` | Scene coupled to player for initial camera anchor |
| G11 | No **initial world seed** (flat grass layer, bedrock, etc.) | Volume always empty at runtime |
| G12 | Inspector shows **no voxel stats** | Operators cannot see block count or dirty regions |
| G13 | Boundary **wall inner faces** at playable inset (≈ ±9.5 m) vs tile indices −10…9 | May disagree with outermost cube footprints—verify when voxel walls replace boundaries |
| G14 | Roll path **horizontal** check uses axis-aligned half-extent + inward epsilon | May reject legal **edge** rolls under rotation—review rotated AABB / contact tolerance |
| G15 | Blocks like **water** may be stored but `physical.collision === false` | Collider builder must use registry flags, not mere occupancy |
| G16 | No **revision / snapshot** semantics on writes | Undefined no-op write behavior; air must never appear in enumeration |

---

## 4. Proposed architecture

### 4.1 Single source of truth

Introduce a **world session** owned by `modules/world`:

- Hold one `WorldVoxelVolume` instance created via `createWorldVoxelVolume(storage)`.
- Expose **read** API to all consumers (`getBlockId`, `isOccupied`, `getNeighbors`).
- Expose **mutations** through the same API (`placeBlock`, …)—future editing tools call here only.
- Optional: thin **Zustand store** or `worldSubscribe(blockChange)` for React/R3F invalidation—not a second copy of block data.

```mermaid
flowchart LR
  subgraph world_module [modules/world]
    volume["WorldVoxelVolume"]
    seed["worldSeedDefaultPlayfield()"]
    subscribe["worldSubscribe / version bump"]
    volume --> subscribe
    seed --> volume
  end
  scene_mesh["scene: mesh builder"]
  world_phys["world: voxel colliders"]
  player_roll["player: roll queries"]
  volume --> scene_mesh
  volume --> world_phys
  volume --> player_roll
```

**Do not** cache block IDs in `scene` or `player` stores. At most cache **derived** GPU buffers or collider handles keyed by a `worldRevision` counter.

### 4.2 Derived views (stateless builders)

| Consumer | Derived artifact | Invalidation |
| -------- | ---------------- | ------------ |
| `scene` | Instanced meshes (grouped by `VoxelMaterialId` or block id) | On `worldRevision` after seed/edit |
| `world` or `scene` | Rapier fixed bodies for `physical.collision === true` | Same |
| `player` | Read-only queries: support height, wedge under roll arc | Per roll attempt (hot path) |

Keep **`WorldPhysicsPlayfield`** boundary colliders until playfield edges are expressed as voxel walls or layout-driven chunks.

### 4.3 Ground transition

Phased replacement:

1. Seed is already at **`cellY = -1`** (07.1); rendering should use `voxelCellToWorldPosition` and existing session snapshot API.
2. Render floor voxels; **hide or shrink** `SceneGroundPlane` fill role (`VOXEL_MATERIAL_ROLE.groundFill`) when voxels cover the surface.
3. Keep **grid overlay** optional via `WORLD_LAYOUT.gridVisible`.

### 4.4 Player movement integration (later subphase)

Order of authority for “can roll here?”:

1. `worldCanApplyTileDelta` (playfield envelope)—keep.
2. **Voxel support query** at target tile (surface height, gap, collision normal)—new, reads volume.
3. `playerValidateControlledRollPath`—extend samples to compare lowest corner against **voxel-derived support height**, not constant `GROUND_Y = 0`.

Player remains a **free dynamic cube**; voxels are **static** colliders until breaking/placing exists.

### 4.5 Module boundary cleanup (during implementation)

- Move **`worldCanApplyTileDelta`** import in `player-use-cube-roll` to `@modules/world`.
- Add cell/world math to **`@modules/voxel`** only.
- Prefer **`world` components** for voxel colliders (`WorldVoxelColliders` next to `WorldPhysicsPlayfield`) so `scene` only composes.
- Long-term: decouple `scene.constants` initial `lookAt` from `PLAYER_WORLD` (use voxel centre at origin).

---

## 5. Data flow (target)

```mermaid
sequenceDiagram
  participant App as apps/web
  participant World as world session
  participant Scene as scene canvas
  participant Phys as Rapier
  participant Player as player store

  App->>World: mount / init seed
  World->>World: placeBlock cells
  World-->>Scene: revision++
  Scene->>Scene: rebuild instanced meshes
  Scene->>Phys: sync fixed colliders
  Player->>World: query support / collision
  Player->>Phys: controlled roll poses
```

---

## 6. Implementation sequence (subphases)

### Phase 07.1 — World session + coordinates (complete)

**Status:** Implemented — session init in `SceneWorldRig`, no voxel rendering or block colliders yet.

**Scope:** Volume lifecycle, seed, cell/world math, iteration API.

**Tasks**

- Add `voxelCellToWorldPosition` / `voxelWorldToCellCoord` (+ tests) in `modules/voxel`.
- Add `worldForEachOccupiedCell` (or extend `WorldVoxelStorage` with iterator), **`worldRevision`** bumped on real writes only (no-op / clear-missing-air does not bump), and optional `worldSubscribe`.
- Add `worldCreateSession()` / `useWorldVolume()` (or document singleton) in `modules/world`; `worldSeedFlatPlayfield(volume)` using layout + bounds.
- Wire session creation from app or `SceneWorldRig` once (no duplicate `createWorldVoxelVolume()` in scene).

**Affected files (expected)**

- `modules/voxel/utils/voxel-cell-world-coordinates.ts` (new)
- `modules/voxel/index.ts`
- `modules/world/utils/world-sparse-voxel-storage.ts`
- `modules/world/world-voxel.types.ts`
- `modules/world/utils/world-create-voxel-volume.ts` or new `world-session.ts`
- `modules/world/index.ts`
- `modules/scene/components/scene-world-rig.tsx` (composition hook only)

**Tests**

- Unit: cell/world round-trip, seed fills expected cell keys, iterator visits only stored cells.
- Local verification via `pnpm run validate`.

**Performance**

- Seed 20×20 floor = 400 cells—trivial.
- Iterator over `Map`—O(occupied).

**Acceptance criteria**

- [x] One global volume instance per game mount; second init is idempotent (`worldInitGameSession`).
- [x] Floor at **`cellY = -1`**: 400 grass cells; spawn body cell `(0, 0, 0)` air; player centre unchanged at **y = 0.5**.
- [x] Facade exports iteration/subscribe/revision; `player-use-cube-roll` uses `@modules/world`.
- [x] Custom `WorldVoxelStorage` contract tests; no-op mutations do not bump revision or notify.
- [x] `pnpm run validate` pass; scoped coverage remains 100%.

---

### Phase 07.2 — Voxel rendering (complete)

**Status:** Implemented — `InstancedMesh` batches from session snapshots; decorative ground plane hidden when voxels render.

**Scope:** Draw occupied cells using registry colours/materials.

**Tasks**

- Pure builder: `worldBuildInstancedBlockMatrices(volume, revision)` → per-material instance attributes (or merge by `surfaceColor`).
- React component `WorldVoxelMesh` or `SceneVoxelBlocks` in `modules/scene` consuming **read-only** volume reference + revision.
- Resolve colour via `voxelGetBlockDefinition` → `voxelResolveMaterialSurfaceColor`.
- Unit cube geometry reuse; `VOXEL_UNIT.cubeFootprintMeters` for scale.

**Affected files**

- `modules/world/utils/world-build-block-instances.ts` (new, pure)
- `modules/scene/components/scene-voxel-blocks.tsx` (new)
- `modules/scene/components/scene-game-canvas-view.tsx`
- Optional: deprecate or gate `SceneGroundPlane` when voxels present

**Tests**

- Unit: matrix count for seeded floor; skips air; material grouping.
- E2E: extend `home-canvas.spec.ts` optional `data-test-voxel-mesh-ready` attribute (pattern matches player ready flag).

**Performance**

- 400 instances ≪ single draw per material with `InstancedMesh`.
- Cap: monitor draw calls = material buckets; avoid per-block `Mesh`.

**Acceptance criteria**

- [x] Seeded blocks visible; colours match `voxel-material-registry` (grass `#6d7f5a`).
- [x] No duplicate block map in scene store — rebuild from `createSnapshot()` on revision only.
- [x] Canvas exposes `data-test-voxel-mesh-ready`, instance count **400**, draw calls **1**; e2e passes.
- [x] `worldAttachGameSession` / `worldDetachGameSession` ref-count canvas ownership.

---

### Phase 07.3 — Voxel physics colliders

**Scope:** Static Rapier colliders for collision-enabled blocks.

**Tasks**

- Pure layout: `worldBuildVoxelColliderDescriptors(snapshot)` → position + half extents + friction from block registry; skip air and `!physical.collision` (e.g. water).
- `SceneVoxelColliderField` + `ScenePhysicsPlayfield` (scene compose Rapier) inside `SceneWorldVoxelSyncProvider`; `WorldPhysicsPlayfield` accepts `includeGround` — omitted when `hasVoxelFloor`.
- `worldDeriveBoundaryColliderLayout` aligned to playable tile outer footprint.
- Single `sceneSubscribeWorldVoxelSyncState` drives mesh + collider rebuild on revision only; rig attach/detach in `useEffect` (Strict Mode safe).

**Affected files**

- `modules/world/utils/world-build-voxel-collider-descriptors.ts`, `world-snapshot-has-voxel-floor.ts`
- `modules/scene/components/scene-voxel-collider-field.tsx`, `scene-physics-playfield.tsx`, `scene-world-voxel-sync-provider.tsx`
- `modules/scene/utils/scene-build/subscribe-world-voxel-sync-state.ts`
- `modules/world/index.ts`, `modules/scene/components/scene-game-canvas-view.tsx`

**Tests**

- Unit: descriptors, floor detection, boundary layout, sync state; air/water omitted; friction fallback.
- Rapier integration: player cuboid rests at **y = 0.5** on 400 floor cuboids.
- Lifecycle: attach → detach → remount session; collider count stable.
- E2E: `data-test-voxel-collider-count` **400**.

**Performance**

- 400 static cuboids acceptable for POC; batch or merge per column later if needed.
- Rebuild colliders only on revision change, not per frame.

**Acceptance criteria**

- [x] Player cube rests on voxel floor (no fall-through) with decorative ground plane hidden when `hasVoxelFloor`.
- [x] Boundary walls still constrain horizontal escape; no duplicate fallback ground + voxel floor.

---

### Phase 07.4 — Player / roll vs voxels

**Scope:** Gameplay truth for stepping onto voxel topology.

**Tasks**

- `worldQueryTileSupportTopYMeters`, clearance, oriented-cube collision, traversal eligibility from snapshot-backed `WorldVoxelRollValidationContext`.
- Integrate into `playerValidateControlledRollPath` (17 arc samples) + pin snapshot in `usePlayerCubeRoll`.
- Playfield checks via `worldTileIsInsidePlayableBounds` (no duplicated `WORLD_LAYOUT` halves).

**Affected files**

- `modules/world/utils/world-query-*.ts`, `world-create-roll-validation-context.ts`
- `modules/player/utils/player-validate-roll-path.ts`
- `modules/player/hooks/player-use-cube-roll.ts`
- `modules/world/utils/world-e2e-test-api.ts` (Playwright block placement)

**Tests**

- Unit + integration: obstacles, gaps, headroom, water, edges, negative coords, pinned revision.
- E2E: `player-world-voxel.spec.ts` blocks roll into placed stone.

**Performance**

- Roll path: 17 samples × (support + cell collision queries on ≤27 cells)—acceptable.

**Acceptance criteria**

- [x] Cannot roll through solid voxel column.
- [x] Existing e2e movement specs pass on flat seeded world.
- [x] Support from volume queries, not constant `GROUND_Y`.
- [x] Oriented-cube vs cell collision along the arc (not angle-only corner checks).

---

### Phase 07.4.1 — Collision correctness and hardening

**Scope:** Close correctness gaps in roll validation before Phase 07.5.

**Tasks**

- Replace SAT-lite corner/center checks with full **OBB vs unit-cell AABB SAT** (15 axes, including edge–edge) in `world-query-oriented-cube-sat.ts`.
- **Adaptive swept** roll validation: coarse segment seeds (`pathSampleCount`) plus bounded binary subdivision on corner displacement (`sweptMaxCornerDisplacementMeters`, `sweptMaxSubdivisionDepth`).
- **Support vs penetration:** geometric support contact (cell top within `groundContactMaxLiftMeters` of cube lowest corner); side/body hits still block.
- **Session mutation policy:** `worldAcquireActiveRollMutationLock` blocks `placeBlock` / `replaceBlock` / `removeBlock` during active rolls; player hook pins snapshot and acquires the lock after validation.
- **No fallback physics ground** (`ScenePhysicsPlayfield` always `includeGround={false}`); decorative `SceneGroundPlane` removed — missing floor cells are not masked.
- **Cached roll context:** `worldAcquireRollValidationContext` keyed by volume revision for movement attempts.
- **Facade imports only** from `@modules/world` in player roll utilities.

**Affected files**

- `modules/world/utils/world-query-oriented-cube-sat.ts`, `world-query-oriented-cube-collision.ts`, `world-query-oriented-cube-math.ts`
- `modules/world/utils/world-roll-mutation-policy.ts`, `world-acquire-roll-validation-context.ts`
- `modules/player/utils/player-validate-roll-path-swept.ts`, `player-validate-roll-path.ts`
- `modules/player/hooks/player-use-cube-roll.ts`
- `modules/scene/components/scene-physics-playfield.tsx`, `scene-world-floor.tsx`
- `modules/world/world-player-roll.constants.ts`, `modules/world/index.ts`

**Tests**

- Regression: grazing body contact, edge–edge SAT, between-sample swept hits, overhead obstacles, missing floor, active-roll volume mutations, four playable boundaries.
- 100% scoped Vitest coverage maintained; existing Rapier integration + Playwright e2e unchanged.

**Acceptance criteria**

- [x] Full OBB–AABB SAT for oriented cube vs cells (edge–edge axes included).
- [x] Conservatively swept roll path (adaptive subdivision, not fixed sample count alone).
- [x] Support contact distinguished from penetration via shared tolerances.
- [x] World mutations blocked during active rolls; snapshot pinned at roll start.
- [x] No Rapier fallback ground or decorative plane concealing missing support.
- [x] No blanket floor-layer collision exemption; geometric support only.
- [x] Roll validation context cache reused until revision changes.

---

### Phase 07.5 — Tooling, inspector, docs

**Scope:** Observability and developer UX (extend existing inspector sections only).

**Tasks**

- Revision-cached `worldReadInspectorSnapshot`: session status, block distribution, playable bounds, floor coverage, spawn, boundary collider count.
- `gameVoxelInspectorDiagnostics` published from scene voxel sync (instances, batches, estimated draw calls, collider counts).
- Player inspector: traversal/support, last roll validation diagnostic (reason, timing, pose/subdivision stats).
- Document authority model, tile/cell mapping, swept/support limitations (no continuous collision claim).

**Affected files**

- `modules/world/utils/world-read-inspector-snapshot.ts`, `world-inspector-snapshot-subscribe.ts`, diagnostic builders
- `modules/world/components/world-inspector.tsx`, `modules/player/components/player-inspector.tsx`
- `modules/player/utils/player-*-diagnostic*`, `modules/_shared/utils/game-voxel-inspector-diagnostics.ts`
- `docs/world-voxel-data.md`

**Acceptance criteria**

- [x] Inspector shows non-zero block count after seed.
- [x] Docs describe authority model, coordinate mapping, and collision sampling limits.
- [x] Rendering panel distinguishes estimated voxel draw calls from renderer stats.
- [x] Diagnostic builders covered at 100% scoped Vitest; E2E unchanged.

---

### Phase 07.6 — Spawn and level bounds

**Scope:** Authoritative session spawn resolution, playable bounds, idle recovery when rest becomes invalid, and inspector visibility — without changing roll speed, camera, or voxel coordinates.

**Tasks**

- `worldResolveSessionSpawn` + `worldValidateSpawnTile`: support, body clearance, headroom, playable bounds, uneven-rest rejection; deterministic fallback scan (`worldEnumeratePlayableTiles`).
- `WorldGameSession.getSpawnState()` refreshed on volume revision; `getSessionGeneration()` for canvas remounts.
- Player init from resolved spawn after voxel colliders sync (`usePlayerWorldSessionInit`); recovery teleports to refreshed spawn when idle tile invalid (`playerApplySpawnRecovery`); kinematic idle hold skips unsupported tiles (`playerPhysicsMaybeHoldIdleGroundPose`).
- Inspector: configured vs resolved spawn, fallback flag, session generation + revision cache keys; player tile-rest validity and recovery diagnostics.
- Vitest (100% scoped), Rapier spawn/collider integration, E2E spawn + support-loss recovery.

**Acceptance criteria**

- [x] Initial spawn matches flat-world milestone (`(0, 0)` on seeded floor); camera and roll behavior unchanged.
- [x] Illegal configured spawns fall back deterministically; empty worlds yield `resolvedTile: null` (seeded create throws).
- [x] Idle player does not kinematic-hold over missing support; revision triggers recovery when not rolling.
- [x] Inspector reflects spawn resolution, rest validity, and last recovery status.

---

### Phase 07.7 — Session load and reset

**Scope:** Deterministic reload without stale meshes, colliders, or input.

**Tasks**

- Versioned `WorldSessionDocument` (v1): layout, playable bounds, configured spawn, occupied cells; validate, serialize, deserialize.
- `worldResetSessionToSeededFixture` / `worldLoadSessionDocument` / `worldSerializeActiveSessionDocument`: atomic replacement via `worldAttemptAtomicSessionReplacement`; invalid payloads rejected without mutating the active session.
- Session lifecycle phases (`initializing`, `ready`, `loading`, `resetting`, `unavailable`, `error`); gameplay input blocked until replacement + player init (`worldIsSessionGameplayBlocked`).
- Before/after replacement hooks, volume sync listeners, roll-mutation lock, player kinematics/diagnostics reset (preferences preserved); scene remount via `sessionGeneration`.
- Developer tooling: `WorldSessionControls` in the World inspector (reset, export/load JSON).

**Acceptance criteria**

- [x] Reset returns to same fixture; no duplicate colliders or ghost instances.
- [x] No roll or input handled mid-reset.

---

### Original Phase P1 — Gravity and ground support stabilization (superseded)

**Scope:** Rapier-authoritative vertical physics, voxel-aware support, fall/land without instant spawn teleport on support loss.

**Tasks**

- `PlayerGroundSupportState` + `landing` movement phase coordinated with idle / roll / settle.
- `playerPhysicsAdvanceVerticalSupportStep` after Rapier steps (logical support, Rapier floor normals, fall constraints, landing handoff).
- Idle kinematic hold aligned to `supportTopYMeters` from volume queries (non-collidable blocks excluded).
- Spawn recovery defers to fall when idle over invalid rest; `force` recovery for out-of-world threshold.
- Player inspector: gravity, ground support, support Y, vertical velocity, fall distance, last landing.

**Affected files**

- `modules/player/player.types.ts`, `player-physics.constants.ts`, `player-store.ts`
- `modules/player/utils/player-physics-vertical-step.ts`, `player-physics-rapier-ground-contact.ts`, `player-physics-logical-support.ts`, `player-physics-fall-mode.ts`
- `modules/player/hooks/player-use-physics-simulation.ts`, `player-apply-spawn-recovery.ts`
- `modules/player/components/player-inspector.tsx`, `docs/player-gravity-support.md`

**Acceptance criteria**

- [x] Support loss while idle transitions to dynamic fall instead of spawn teleport.
- [x] Landing uses Rapier floor normals + voxel support height.
- [x] Controlled rolls unchanged on flat seeded world.
- [x] Out-of-world respawn via configurable Y threshold.
- [x] Inspector surfaces gravity/support diagnostics.

---

### Phase 07.8 — Performance and manual QA

**Scope:** Measure before optimizing.

**Tasks**

- Profile draw calls, static collider count, mesh rebuild allocations, frame time on full 20×20 floor fixture.
- Manual GPU/device pass (orthographic fit, shadows, instancing).
- Optimize only measured bottlenecks.

**Acceptance criteria**

- [ ] Documented baseline metrics in PR or `docs/` note.
- [ ] No per-frame full volume scans in hot paths.

---

## 7. Verification (summary)

| Layer | Phase 07 expectation |
| ----- | -------------------- |
| Local | `pnpm run validate` (typecheck, Biome check, production build) |
| Manual browser | Canvas mount, movement, touch pad, gamepad on `pnpm dev` |
| Manual | GPU check: instancing, shadows, orthographic framing with 20×20 field |

---

## 8. Performance considerations

| Area | Risk | Mitigation |
| ---- | ---- | ---------- |
| Mesh rebuild on every edit | CPU/GC spikes | Bump `worldRevision`; debounce mesh/collider rebuild; dirty regions later |
| Draw calls | One mesh per block | InstancedMesh per material; merge geometries only if profiling demands |
| Physics | Hundreds of cuboids | Accept for POC; compound colliders / heightfield later |
| Memory | Sparse map | Keep sparse storage; chunk `WorldVoxelStorage` when iteration spans grow |
| React re-renders | Volume in context | Store revision integer in Zustand; volume in module scope |

---

## 9. Out of scope for Phase 07

- Chunk streaming, procedural terrain, mesh greedy merging (ambient occlusion).
- Block breaking/placing UI multiplayer sync.
- Replacing `WORLD_LAYOUT` with data-driven extents from voxels alone.
- Water simulation, glass connectivity, foliage sway.

---

## 10. Risk register

| Risk | Mitigation |
| ---- | ---------- |
| Tile vs cell confusion | Single documented mapping; tests at boundaries (negative tiles/cells) |
| Square ground plane vs 20×20 layout | Fix plane args to use `groundDepthMeters` when keeping plane; or remove plane after 07.2 |
| Scene ↔ player coupling for camera | Track separately; not blocking 07.1–07.3 |
| Deep imports | Enforce facade exports in each subphase PR |
| Duplicate floor colliders | Keep `WorldPhysicsPlayfield` floor until voxel floor proven; then remove one source |
| Five-sample roll validation insufficient for 3D obstacles | Add world traversal / sweep queries in 07.4 |
| Inspector does not prove GPU or Rapier pose | Require manual visual check on `pnpm dev` |

**Implementation entry:** start with **Phase 07.1** (storage, coordinates, session). Flat-world milestone: no climbing, falling, or in-roll editing until later design.

---

## 11. Checklist before closing Phase 07

- [ ] `createWorldVoxelVolume` used at runtime exactly once per session path.
- [ ] Scene and physics read blocks only through `WorldVoxelVolume` / world session API.
- [ ] `modules/voxel` remains free of world/player/scene imports.
- [ ] `pnpm run validate` pass locally.
- [ ] `docs/world-voxel-data.md` updated to remove “not yet wired” language.

---

*Report prepared for Phase 07 planning. Implement subphases in order; adjust scope in PR descriptions, not by duplicating voxel state.*
