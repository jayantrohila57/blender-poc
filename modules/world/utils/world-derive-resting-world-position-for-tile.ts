import type { VoxelTileCoord } from "@modules/voxel"
import { VOXEL_CUBE_BODY, voxelTileToWorldPosition } from "@modules/voxel"
import type { VoxelWorldPosition } from "@modules/voxel/voxel.types"
import { worldQueryTileSupportTopYMeters } from "@modules/world/utils/world-query-tile-support"
import type { WorldVoxelRollValidationContext } from "@modules/world/world-roll-validation.types"

export type WorldRestingWorldPositionForTile =
  | {
      kind: "supported"
      position: VoxelWorldPosition
      supportTopYMeters: number
    }
  | {
      kind: "unsupported"
      nominalPosition: VoxelWorldPosition
      supportTopYMeters: number | null
    }

export function worldDeriveRestingWorldPositionForTile(
  context: WorldVoxelRollValidationContext,
  tile: VoxelTileCoord
): WorldRestingWorldPositionForTile {
  const nominalPosition = voxelTileToWorldPosition(tile)
  const supportTopYMeters = worldQueryTileSupportTopYMeters(context, tile)

  if (supportTopYMeters === null) {
    return {
      kind: "unsupported",
      nominalPosition,
      supportTopYMeters: null,
    }
  }

  return {
    kind: "supported",
    supportTopYMeters,
    position: {
      x: nominalPosition.x,
      y: supportTopYMeters + VOXEL_CUBE_BODY.cubeHalfExtentMeters,
      z: nominalPosition.z,
    },
  }
}
