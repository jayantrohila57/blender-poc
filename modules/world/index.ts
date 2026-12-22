export { WorldInspector } from "@modules/world/components/world-inspector"
export { WorldPhysicsPlayfield } from "@modules/world/components/world-physics-playfield"
export { WorldSessionControls } from "@modules/world/components/world-session-controls"
export { worldAcquireRollValidationContext } from "@modules/world/utils/world-acquire-roll-validation-context"
export {
  type WorldAuthoredGroundLayout,
  worldSetAuthoredGate,
} from "@modules/world/utils/world-authored-ground"
export { worldBuildVoxelColliderDescriptors } from "@modules/world/utils/world-build-voxel-collider-descriptors"
export { worldBuildVoxelInstanceBatches } from "@modules/world/utils/world-build-voxel-instance-batches"
export { worldUpdateChunkLoadWindow } from "@modules/world/utils/world-chunk-window"
export { worldCreateRollValidationContext } from "@modules/world/utils/world-create-roll-validation-context"
export { createWorldVoxelVolume } from "@modules/world/utils/world-create-voxel-volume"
export { worldDeriveBoundaryColliderLayout } from "@modules/world/utils/world-derive-boundary-collider-layout"
export {
  type WorldPlayableTileBounds,
  worldCanApplyTileDelta,
  worldDerivePlayableTileBounds,
  worldGetPlayableTileBounds,
  worldLayoutForBounds,
  worldTileIsInsidePlayableBounds,
} from "@modules/world/utils/world-derive-playable-tile-bounds"
export { worldDeriveRestingWorldPositionForTile } from "@modules/world/utils/world-derive-resting-world-position-for-tile"
export { worldDeriveTileCount } from "@modules/world/utils/world-derive-tile-count"
export { worldDeserializeSessionDocument } from "@modules/world/utils/world-deserialize-session-document"
export { worldEnumeratePlayableTiles } from "@modules/world/utils/world-enumerate-playable-tiles"
export {
  type WorldFlatGroundProfile,
  worldBuildFlatGround,
  worldFlatGroundChunkKey,
  worldSyncFlatGroundWindow,
} from "@modules/world/utils/world-flat-ground"
export {
  type WorldAtomicSessionReplacementRequest,
  type WorldAtomicSessionReplacementResult,
  worldAttachGameSession,
  worldAttemptAtomicSessionReplacement,
  worldCreateGameSession,
  worldCreateGameSessionFromVolume,
  worldCreateSnapshotFromSession,
  worldDetachGameSession,
  worldGetGameSession,
  worldInitGameSession,
  worldPeekGameSession,
  worldPeekGameSessionAttachCount,
} from "@modules/world/utils/world-game-session"
export {
  worldLevelBlockAllowed,
  worldSetLevelBlockPolicy,
} from "@modules/world/utils/world-level-block-policy"
export { worldQueryOrientedCubeIntersectsBlockingCollision } from "@modules/world/utils/world-query-oriented-cube-collision"
export {
  worldQueryTileCeilingYMeters,
  worldQueryTileSupportTopYMeters,
} from "@modules/world/utils/world-query-tile-support"
export type { WorldInspectorSnapshot } from "@modules/world/utils/world-read-inspector-snapshot"
export { worldReadInspectorSnapshot } from "@modules/world/utils/world-read-inspector-snapshot"
export { worldSubscribeActiveGameSession } from "@modules/world/utils/world-replace-active-game-session"
export {
  worldLoadSessionDocument,
  worldResetSessionToSeededFixture,
  worldSerializeActiveSessionDocument,
} from "@modules/world/utils/world-reset-session"
export { worldResolveBlockInstanceAppearance } from "@modules/world/utils/world-resolve-block-instance-appearance"
export { worldResolveSessionSpawn } from "@modules/world/utils/world-resolve-session-spawn"
export { worldSeedFlatPlayfieldFloor } from "@modules/world/utils/world-seed-flat-playfield-floor"
export {
  worldBuildDocument,
  worldSerializeDefaultSeededSessionDocument,
  worldSerializeSessionDocument,
  worldStringifySessionDocument,
} from "@modules/world/utils/world-serialize-session-document"
export {
  worldIsSessionGameplayBlocked,
  worldPeekSessionLifecycle,
  worldSessionLifecycleMarkReady,
  worldSubscribeSessionLifecycle,
} from "@modules/world/utils/world-session-lifecycle"
export { worldSessionHasRenderableVoxels } from "@modules/world/utils/world-session-rendering"
export {
  worldRegisterSessionAfterReplace,
  worldRegisterSessionBeforeReplace,
} from "@modules/world/utils/world-session-replacement-hooks"
export { worldSnapshotHasVoxelFloor } from "@modules/world/utils/world-snapshot-has-voxel-floor"
export { createWorldSparseVoxelStorage } from "@modules/world/utils/world-sparse-voxel-storage"
export {
  WORLD_TERRAIN_SCENARIOS,
  worldLoadTerrainScenario,
} from "@modules/world/utils/world-terrain-scenario"
export {
  worldTileToFloorCellCoord,
  worldTileToSpawnBodyCellCoord,
} from "@modules/world/utils/world-tile-floor-cell"
export {
  useWorldTrail,
  type WorldTrailDocument,
  worldTrailCancelFlight,
  worldTrailFinishFlight,
  worldTrailRecord,
  worldTrailReset,
  worldTrailSnapshot,
  worldTrailTrackFlight,
} from "@modules/world/utils/world-trail"
export { worldValidateSessionDocument } from "@modules/world/utils/world-validate-session-document"
export { worldValidatePlayerSpawnClearance } from "@modules/world/utils/world-validate-spawn-clearance"
export { worldValidateSpawnTile } from "@modules/world/utils/world-validate-spawn-tile"
export {
  worldNotifyVolumeSyncListeners,
  worldRegisterVolumeSyncListener,
} from "@modules/world/utils/world-volume-sync-listeners"
export {
  worldWaitForAttachedSession,
  worldWaitForSessionReady,
} from "@modules/world/utils/world-wait-for-session-ready"
export { worldWriteInstanceMatrix } from "@modules/world/utils/world-write-instance-matrix"
export {
  useWorldZones,
  type WorldZoneDefinition,
  type WorldZoneDocument,
  worldZoneAt,
  worldZoneObserve,
  worldZoneReset,
  worldZoneSnapshot,
} from "@modules/world/utils/world-zones"
export {
  WORLD_DEFAULT_FLOOR_BLOCK_ID,
  WORLD_DEFAULT_SPAWN_TILE,
  WORLD_FLOOR_CELL_Y,
  WORLD_LAYOUT,
  WORLD_SEEDED_FLOOR_CELL_COUNT,
  WORLD_SESSION_LIMITS,
} from "@modules/world/world.constants"
export { WORLD_PLAYER_ROLL_PHYSICS } from "@modules/world/world-player-roll.constants"
export type { WorldVoxelRollValidationContext } from "@modules/world/world-roll-validation.types"
export {
  WORLD_SESSION_DOCUMENT_VERSION,
  type WorldSessionDocument,
  type WorldSessionDocumentCell,
} from "@modules/world/world-session-document.types"
export type { PlayerSpawnRecoveryStatus } from "@modules/world/world-spawn.types"
export type {
  WorldGameSession,
  WorldVoxelCellNeighbors,
  WorldVoxelCellSnapshot,
  WorldVoxelCellVisitor,
  WorldVoxelChangeEvent,
  WorldVoxelChangeListener,
  WorldVoxelChunk,
  WorldVoxelSnapshot,
  WorldVoxelStorage,
  WorldVoxelVolume,
} from "@modules/world/world-voxel.types"
export type {
  WorldVoxelColliderBuildResult,
  WorldVoxelColliderDescriptor,
} from "@modules/world/world-voxel-collider.types"
export type {
  WorldVoxelInstanceBatch,
  WorldVoxelInstanceBuildResult,
} from "@modules/world/world-voxel-render.types"
