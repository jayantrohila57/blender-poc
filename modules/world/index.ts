export { WorldInspector } from "@modules/world/components/world-inspector"
export { WorldSessionControls } from "@modules/world/components/world-session-controls"
export { WorldPhysicsPlayfield } from "@modules/world/components/world-physics-playfield"
export { worldBindE2eTestApi } from "@modules/world/utils/world-e2e-test-api"
export type { WorldE2eTestApi } from "@modules/world/utils/world-e2e-test-api"
export { worldBuildVoxelColliderDescriptors } from "@modules/world/utils/world-build-voxel-collider-descriptors"
export { worldAcquireRollValidationContext } from "@modules/world/utils/world-acquire-roll-validation-context"
export { worldCreateRollValidationContext } from "@modules/world/utils/world-create-roll-validation-context"
export { worldBuildVoxelInstanceBatches } from "@modules/world/utils/world-build-voxel-instance-batches"
export { createWorldVoxelVolume } from "@modules/world/utils/world-create-voxel-volume"
export { worldDeriveBoundaryColliderLayout } from "@modules/world/utils/world-derive-boundary-collider-layout"
export {
  type WorldPlayableTileBounds,
  worldCanApplyTileDelta,
  worldDerivePlayableTileBounds,
  worldTileIsInsidePlayableBounds,
} from "@modules/world/utils/world-derive-playable-tile-bounds"
export { worldDeriveTileCount } from "@modules/world/utils/world-derive-tile-count"
export { worldDeriveRestingWorldPositionForTile } from "@modules/world/utils/world-derive-resting-world-position-for-tile"
export { worldEnumeratePlayableTiles } from "@modules/world/utils/world-enumerate-playable-tiles"
export { worldResolveSessionSpawn } from "@modules/world/utils/world-resolve-session-spawn"
export {
  worldAttemptAtomicSessionReplacement,
  worldAttachGameSession,
  worldCreateGameSession,
  worldCreateGameSessionFromVolume,
  worldCreateIsolatedGameSession,
  worldCreateSnapshotFromSession,
  worldDetachGameSession,
  worldDisposeGameSessionForTests,
  worldGetGameSession,
  worldInitGameSession,
  worldPeekGameSession,
  worldPeekGameSessionAttachCount,
} from "@modules/world/utils/world-game-session"
export {
  worldLoadSessionDocument,
  worldResetSessionToSeededFixture,
  worldSerializeActiveSessionDocument,
} from "@modules/world/utils/world-reset-session"
export {
  worldDeserializeSessionDocument,
} from "@modules/world/utils/world-deserialize-session-document"
export {
  worldSerializeDefaultSeededSessionDocument,
  worldSerializeSessionDocument,
  worldStringifySessionDocument,
} from "@modules/world/utils/world-serialize-session-document"
export { worldValidateSessionDocument } from "@modules/world/utils/world-validate-session-document"
export {
  worldIsSessionGameplayBlocked,
  worldPeekSessionLifecycle,
  worldSessionLifecycleMarkReady,
  worldSubscribeSessionLifecycle,
} from "@modules/world/utils/world-session-lifecycle"
export {
  worldRegisterSessionAfterReplace,
  worldRegisterSessionBeforeReplace,
} from "@modules/world/utils/world-session-replacement-hooks"
export { worldRegisterVolumeSyncListener } from "@modules/world/utils/world-volume-sync-listeners"
export { worldSubscribeActiveGameSession } from "@modules/world/utils/world-replace-active-game-session"
export type { WorldInspectorSnapshot } from "@modules/world/utils/world-read-inspector-snapshot"
export { worldReadInspectorSnapshot } from "@modules/world/utils/world-read-inspector-snapshot"
export { worldResolveBlockInstanceAppearance } from "@modules/world/utils/world-resolve-block-instance-appearance"
export {
  worldAcquireActiveRollMutationLock,
  worldIsActiveRollMutationLocked,
  worldReleaseActiveRollMutationLock,
  worldSubscribeActiveRollMutationUnlock,
} from "@modules/world/utils/world-roll-mutation-policy"
export { worldQueryOrientedCubeIntersectsBlockingCollision } from "@modules/world/utils/world-query-oriented-cube-collision"
export {
  worldQueryCubeHasSupportAtMinY,
  worldQueryMinSupportTopUnderCube,
} from "@modules/world/utils/world-query-support-under-cube"
export { worldQueryTileSupportTopYMeters } from "@modules/world/utils/world-query-tile-support"
export { worldQueryTileTraversalEligible } from "@modules/world/utils/world-query-tile-traversal"
export { worldSeedFlatPlayfieldFloor } from "@modules/world/utils/world-seed-flat-playfield-floor"
export { worldSessionHasRenderableVoxels } from "@modules/world/utils/world-session-rendering"
export { worldSnapshotHasVoxelFloor } from "@modules/world/utils/world-snapshot-has-voxel-floor"
export { createWorldSparseVoxelStorage } from "@modules/world/utils/world-sparse-voxel-storage"
export {
  worldTileToFloorCellCoord,
  worldTileToSpawnBodyCellCoord,
} from "@modules/world/utils/world-tile-floor-cell"
export { worldValidatePlayerSpawnClearance } from "@modules/world/utils/world-validate-spawn-clearance"
export { worldValidateSpawnTile } from "@modules/world/utils/world-validate-spawn-tile"
export { worldWriteInstanceMatrix } from "@modules/world/utils/world-write-instance-matrix"
export {
  WORLD_DEFAULT_FLOOR_BLOCK_ID,
  WORLD_DEFAULT_SPAWN_TILE,
  WORLD_FLOOR_CELL_Y,
  WORLD_LAYOUT,
  WORLD_SEEDED_FLOOR_CELL_COUNT,
} from "@modules/world/world.constants"
export type {
  WorldGameSession,
  WorldVoxelCellNeighbors,
  WorldVoxelCellSnapshot,
  WorldVoxelChangeEvent,
  WorldVoxelChangeListener,
  WorldVoxelSnapshot,
  WorldVoxelStorage,
  WorldVoxelVolume,
} from "@modules/world/world-voxel.types"
export type {
  WorldVoxelColliderBuildResult,
  WorldVoxelColliderDescriptor,
} from "@modules/world/world-voxel-collider.types"
export type { WorldVoxelRollValidationContext } from "@modules/world/world-roll-validation.types"
export { WORLD_PLAYER_ROLL_PHYSICS } from "@modules/world/world-player-roll.constants"
export type {
  WorldVoxelInstanceBatch,
  WorldVoxelInstanceBuildResult,
} from "@modules/world/world-voxel-render.types"
