# Engine architecture

## Layers

| Module | Owns |
|--------|------|
| `packages/*` | Three/R3F/Rapier/UI adapters |
| `modules/voxel` | Units, blocks, materials, chunk coordinates |
| `modules/world` | `WorldVoxelVolume`, sessions, spawn, collider layout |
| `modules/terrain` | Seeded heightmap → volume |
| `modules/player` | Input, motion state machine, kinematic pose writer |
| `modules/scene` | Rendering, camera, metrics, gameplay observation hook |
| `modules/gameplay` | Events, objectives, hazards (no direct pose writes) |
| `modules/lab` | Scenario registry and shell |
| `apps/game`, `apps/lab`, `apps/library` | Routes and thin composition per app |

## Physics ownership

A single `usePlayerPhysicsSimulation` hook writes Rapier kinematic targets and the player Zustand frame. `SceneGameplayObserver` reads the frame after each physics step.

## World data

Packed 16³ chunks with `setChunkLoaded` gate gameplay and meshing. Revisions invalidate seam chunks for incremental meshes and merged colliders (`sceneBuildWorldVoxelSyncState`).

## Session lifecycle

`worldAttachGameSession` (canvas mount) → `initializing` → player spawn → `ready`. Lab blocks input until lifecycle is `ready`.

## Gameplay design (documentation)

Planned player resources, elemental systems, and ability managers are specified in [game-design/player-architecture.md](./game-design/player-architecture.md) (proposed; not yet implemented as separate modules).