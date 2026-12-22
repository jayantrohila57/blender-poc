import {
  VOXEL_BLOCK,
  VOXEL_CUBE_BODY,
  type VoxelTileCoord,
} from "@modules/voxel"
import {
  type WorldFlatGroundProfile,
  worldBuildDocument,
  worldBuildFlatGround,
  worldSyncFlatGroundWindow,
} from "@modules/world"
import type { GameSaveSnapshot } from "./game-save.types"

/** Authored map expansion migrates old local saves without losing character progression. */
export function gameRefreshAuthoredCheckpoint(
  snapshot: GameSaveSnapshot,
  ground?: WorldFlatGroundProfile
): GameSaveSnapshot {
  if (!ground?.authored) return snapshot
  const old = snapshot.world.playableTileBounds
  const bounds = ground.bounds
  const sameBounds =
    old.minTileX === bounds.minTileX &&
    old.maxTileX === bounds.maxTileX &&
    old.minTileZ === bounds.minTileZ &&
    old.maxTileZ === bounds.maxTileZ
  const foundation = ground.authored.foundation
  const hasFoundation =
    !foundation ||
    (snapshot.world.occupiedCells ?? []).some(
      (cell) =>
        cell.cellX === foundation.bounds.minTileX &&
        cell.cellZ === foundation.bounds.minTileZ &&
        cell.cellY === -foundation.depth - 1 &&
        cell.blockId === foundation.block
    )
  if (sameBounds && hasFoundation) return snapshot
  const built = worldBuildFlatGround(ground, false)
  const safe = (tile: VoxelTileCoord) =>
    built.volume.getSolidTops(tile.tileX, tile.tileZ).includes(0) &&
    built.volume.getBlockId({
      cellX: tile.tileX,
      cellY: 0,
      cellZ: tile.tileZ,
    }) === VOXEL_BLOCK.AIR
  const checkpoint =
    snapshot.checkpoint && safe(snapshot.checkpoint)
      ? snapshot.checkpoint
      : ground.spawn
  const tile = safe(snapshot.pose.tile) ? snapshot.pose.tile : checkpoint
  const visited = snapshot.trail?.visited.filter(safe) ?? []
  if (!visited.some((p) => p.tileX === tile.tileX && p.tileZ === tile.tileZ))
    visited.push(tile)
  const jumps =
    snapshot.trail?.jumps?.filter((jump) => {
      const first = jump[0],
        last = jump.at(-1)
      return first && last && safe(first) && safe(last)
    }) ?? []
  worldSyncFlatGroundWindow(built.volume, ground, tile, false, checkpoint)
  return {
    ...snapshot,
    world: worldBuildDocument(
      built.volume,
      built.bounds,
      built.configuredSpawnTile
    ),
    pose: {
      tile,
      centerY: VOXEL_CUBE_BODY.cubeHalfExtentMeters,
      orientation: snapshot.pose.orientation,
    },
    checkpoint,
    trail: {
      visited,
      distanceMeters: snapshot.trail?.distanceMeters ?? 0,
      jumps,
    },
    zones: sameBounds ? snapshot.zones : undefined,
  }
}
