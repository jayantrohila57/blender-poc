# World integration plan — Phase 07.1

Audit baseline: 98548e81db757689d426207f0e2a032266d1db4a. Static source review, not runtime validation.

## Existing architecture
- modules/voxel/index.ts and voxel-block-registry.ts: shared 1 m units, six faces, block/material registries. Collision and occupancy differ (water is stored but non-colliding).
- modules/world/world-voxel.types.ts, utils/world-create-voxel-volume.ts and utils/world-sparse-voxel-storage.ts: injectable sparse Map storage; missing cells are air; no enumeration, revision, or subscriptions.
- modules/world/world.constants.ts and utils/world-derive-playable-tile-bounds.ts: 20 x 20 m, tile indices -10 through 9 on both axes.
- modules/voxel/utils/voxel-tile-world-coordinates.ts: X/Z centers are (index + 0.5) times tile size; player resting Y is fixed. Initial tile (0,0) corresponds to (0.5,0.5,0.5) m.
- modules/world/components/world-physics-playfield.tsx and utils/world-derive-boundary-collider-layout.ts: fixed floor and four walls; wall inner faces appear at +/-9.5 m rather than +/-10 m, inconsistent with outermost tile footprints. Verify and correct with regression tests.
- modules/scene/components/scene-player.tsx: dynamic Rapier body with explicit cuboid collider; controlled roll switches body mode.
- modules/player/hooks/player-use-cube-roll.ts and utils/player-validate-roll-path.ts: bounds gate and five sampled roll poses; no voxel collision query. Horizontal extent check uses unrotated half-size and strict inward epsilon, which can reject legal edge landings. Review exact rotated extents and contact tolerance.
- modules/scene/components/scene-isometric-camera.tsx: follows player, with fixed resting height during scripted rolls. Preserve for flat-world milestone.

## Proposed architecture
World owns one session-scoped volume and revisioned immutable snapshots; voxel owns coordinate math and registry semantics; scene derives render instances; physics derives fixed colliders; player queries world traversal and validates swept roll geometry before starting. No reverse dependency from world to player or scene. Use public module facades; existing deep world import in player roll hook should be replaced.

Data flow: level definition -> validated volume -> revision/snapshot -> render and collider projections; input -> player roll gate -> world occupancy/collision query -> controlled roll -> logical tile commit.

Proposed coordinate convention: cell (x,y,z) occupies [x,x+1] x [y,y+1] x [z,z+1] in shared unit meters; floor layer y=-1, obstacle layer y=0. Explicitly test negative coordinates and boundaries. Keep flat player movement initially; no climbing, falling, editing during roll, or arbitrary elevation until separately designed. Keep existing floor as temporary support, not duplicate voxel floor colliders.

## Implementation sequence
| Phase | Work and acceptance |
| --- | --- |
| 07.2 | Extend storage/volume with occupied-cell enumeration, stable revision snapshots and subscriptions; no-op writes do not emit, air never enumerated, custom storage contract tested. Add cell/world conversions in voxel. Create deterministic session fixture with safe spawn. |
| 07.3 | Scene renders fixture from volume snapshots, grouped by material; honor opacity and color registry. No per-frame rebuilding; test placement and removal projection, manual visual check. |
| 07.4 | Derive fixed collider descriptors only for collision-enabled blocks, using registry friction and shared dimensions. Avoid duplicate floor geometry. Verify wall alignment and Rapier contacts. |
| 07.5 | Inject world traversal into player gate; reject blocked destination and swept rotated-cube collisions, including overhead and adjacent geometry; allow touching support without penetration. Do not rely on five samples alone for arbitrary obstacle safety. Test legal edge rolls, blocked rolls, latest-input-wins and all adapters. |
| 07.6 | Validate level bounds and spawn support/clearance. Preserve initial flat coordinate semantics. Test all four edges and invalid spawn. |
| 07.7 | Add deterministic session load/reset; clear pending input and roll state, reset body/store together, dispose old meshes/colliders, reject or defer edits during active rolls. |
| 07.8 | Measure draw calls, collider counts, allocations and frame times on representative fixture; optimize only measured bottlenecks. Add local browser regressions and manual GPU/device checks. |

## Files and tests
Primary existing files are listed above. New pure helpers belong in modules/voxel/utils and modules/world/utils; scene projection components belong in modules/scene; player traversal integration belongs in modules/player. Exact new filenames are implementation decisions. Keep package wrappers free of game logic. Add colocated tests for all new game-domain logic, including storage contract, revisions, transforms, registry collision semantics, projection parity, spawn, sweep and reset. Preserve 100% scoped coverage without expanding exclusions. Run pnpm run validate and pnpm run test:e2e locally; do not add CI. Browser inspector assertions do not prove GPU appearance or physical poses; manual visual and Rapier integration checks are required.

## Scope and limitations
Start with 07.2 only. No chunk streaming, greedy meshing, terrain generation, persistence, level editor, vertical movement or gameplay objectives yet. The coordinate convention, flat-world milestone and temporary floor strategy are proposed decisions, not existing behavior. Static review covered the core files listed above, not every repository file or physical input test. No application code changed and no local tests executed.
