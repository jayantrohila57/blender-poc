import type { MapMarkerType } from "@modules/map/map.types"
import { mapTileToWorldCenter } from "@modules/map/utils/map-coordinates"
import type { MapManager } from "@modules/map/utils/map-manager"
import {
  VOXEL_BLOCK,
  type VoxelBlockId,
  type VoxelCellCoord,
  voxelCellToWorldPosition,
} from "@modules/voxel"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

export const MAP_WORLD_MARKER_ID_PREFIX = "world:"

const TILE_MARKER_BLOCKS: ReadonlyMap<VoxelBlockId, MapMarkerType> = new Map([
  [VOXEL_BLOCK.DESTINATION, "destination"],
  [VOXEL_BLOCK.CHECKPOINT, "checkpoint"],
  [VOXEL_BLOCK.COLLECTIBLE, "collectible"],
  [VOXEL_BLOCK.HAZARD, "hazard"],
  [VOXEL_BLOCK.SWITCH, "interactive"],
  [VOXEL_BLOCK.CRATE, "interactive"],
  [VOXEL_BLOCK.DOOR, "interactive"],
  [VOXEL_BLOCK.PLATE, "interactive"],
])

function markerIdForCell(cell: VoxelCellCoord, blockId: VoxelBlockId): string {
  return `${MAP_WORLD_MARKER_ID_PREFIX}${cell.cellX},${cell.cellY},${cell.cellZ}:${blockId}`
}

export function mapSyncWorldMarkersFromSession(
  manager: MapManager,
  session: WorldGameSession | null
): void {
  manager.clearMarkers((marker) =>
    marker.id.startsWith(MAP_WORLD_MARKER_ID_PREFIX)
  )
  if (!session) return

  const volume = session.volume
  volume.forEachOccupiedCell((cell, blockId) => {
    const type = TILE_MARKER_BLOCKS.get(blockId)
    if (!type) return
    if (cell.cellY !== WORLD_FLOOR_CELL_Y) {
      if (blockId !== VOXEL_BLOCK.COLLECTIBLE) return
    }
    const worldPosition =
      cell.cellY === WORLD_FLOOR_CELL_Y
        ? mapTileToWorldCenter({ tileX: cell.cellX, tileZ: cell.cellZ })
        : voxelCellToWorldPosition(cell)

    manager.registerMarker({
      id: markerIdForCell(cell, blockId),
      type,
      worldPosition,
      label: blockId,
      metadata: { source: "world" },
    })
  })
}
