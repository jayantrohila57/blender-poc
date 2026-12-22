import type { AbilitySessionDocumentV1 } from "@modules/abilities"
import type {
  GameplayPickupDocument,
  GameplayPlayerStateDocumentV1,
  GameplayRuntimeState,
} from "@modules/gameplay"
import type { PlayerOrientationQuaternion } from "@modules/player"
import type { VoxelTileCoord } from "@modules/voxel"
import type {
  WorldSessionDocument,
  WorldTrailDocument,
  WorldZoneDocument,
} from "@modules/world"

export const GAME_SAVE_VERSION = 1 as const
export type GameCompletedRegion = Readonly<{
  levelId: string
  trail?: WorldTrailDocument
  zones?: WorldZoneDocument
  pickups?: GameplayPickupDocument
}>
export type GameSaveSnapshot = Readonly<{
  version: typeof GAME_SAVE_VERSION
  levelId: string
  world: WorldSessionDocument
  player: GameplayPlayerStateDocumentV1
  abilities: AbilitySessionDocumentV1
  pose: Readonly<{
    tile: VoxelTileCoord
    centerY: number
    orientation: PlayerOrientationQuaternion
  }>
  checkpoint: GameplayRuntimeState["checkpointTile"]
  objectives: GameplayRuntimeState["objectives"]
  trail?: WorldTrailDocument
  zones?: WorldZoneDocument
  pickups?: GameplayPickupDocument
  resources: Readonly<{ blocks: number; collectibles: number }>
  completedRegions?: readonly GameCompletedRegion[]
}>

export type GameSaveSummary = {
  id: string
  name: string
  levelId: string
  createdAt: number
  updatedAt: number
  revision: number
  activeSnapshotId: string | null
  previousSnapshotId: string | null
}
export type GameSaveRecord = {
  saveId: string
  snapshotId: string
  createdAt: number
  data: GameSaveSnapshot
}
export type LoadedGameSave = {
  summary: GameSaveSummary
  snapshot: GameSaveSnapshot | null
  recovered: boolean
}
export type GameSaveBackup = {
  version: typeof GAME_SAVE_VERSION
  name: string
  levelId: string
  snapshot: GameSaveSnapshot | null
}
