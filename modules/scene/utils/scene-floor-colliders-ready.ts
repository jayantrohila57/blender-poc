import type { SceneWorldVoxelSyncState } from "@modules/scene/utils/scene-build-world-voxel-sync-state"
import { WORLD_SEEDED_FLOOR_CELL_COUNT } from "@modules/world/world.constants"

/** True when the full seeded floor collider set is present (avoids partial-floor idle). */
export function sceneFloorCollidersReady(
  syncState: SceneWorldVoxelSyncState,
  expectedFloorColliderCount = WORLD_SEEDED_FLOOR_CELL_COUNT
): boolean {
  return (
    syncState.hasVoxelFloor &&
    syncState.colliderCount >= expectedFloorColliderCount
  )
}
