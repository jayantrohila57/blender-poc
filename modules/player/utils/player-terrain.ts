import type {
  PlayerFrame,
  PlayerImmersion,
  PlayerMotion,
  PlayerPosition,
  PlayerTilePosition,
} from "@modules/player/player.types"
import { PLAYER_DRY } from "@modules/player/player-physics.constants"
import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"
import {
  VOXEL_CUBE_BODY,
  VOXEL_UNIT,
  voxelCellBottomSurfaceYMeters,
  voxelCellTopSurfaceYMeters,
  voxelGetBlockDefinition,
  voxelTileToWorldPosition,
  voxelWorldToCellCoord,
} from "@modules/voxel"
import type { WorldVoxelRollValidationContext } from "@modules/world"

const half = VOXEL_CUBE_BODY.cubeHalfExtentMeters
const size = VOXEL_UNIT.cubeFootprintMeters

export function playerSurface(
  world: WorldVoxelRollValidationContext,
  tile: PlayerTilePosition,
  top: number
) {
  const point = voxelTileToWorldPosition(tile)
  point.y = top - half
  return voxelGetBlockDefinition(world.getBlockId(voxelWorldToCellCoord(point)))
    .gameplay
}

export function playerCoast(
  world: WorldVoxelRollValidationContext,
  tile: PlayerTilePosition,
  top: number,
  direction: PlayerInputDirection | null,
  remaining: number
): PlayerMotion | null {
  if (!direction || remaining <= 0 || !playerSurface(world, tile, top).slippery)
    return null
  return { phase: "sliding", direction, remaining }
}

type WaterSample = {
  -readonly [K in keyof PlayerImmersion]: PlayerImmersion[K]
}

function sampleColumn(
  world: WorldVoxelRollValidationContext,
  tile: PlayerTilePosition,
  position: PlayerPosition,
  sample: WaterSample
) {
  const center = voxelTileToWorldPosition(tile)
  const width =
    size - Math.abs(center.x - position.x) - Math.abs(center.z - position.z)
  if (width <= 0) return
  const feet = position.y - half
  const head = position.y + half
  const cell = voxelWorldToCellCoord({ ...center, y: feet })
  for (; voxelCellBottomSurfaceYMeters(cell) < head; cell.cellY++) {
    const { gameplay } = voxelGetBlockDefinition(world.getBlockId(cell))
    if (!gameplay.water) continue
    const top = voxelCellTopSurfaceYMeters(cell)
    const depth =
      Math.min(head, top) - Math.max(feet, voxelCellBottomSurfaceYMeters(cell))
    const weight = (width * depth) / (size * size)
    sample.fraction += weight
    sample.surfaceY = Math.max(sample.surfaceY ?? top, top)
    sample.buoyancy += gameplay.buoyancy * weight
    sample.speedFactor += gameplay.speedFactor * weight
    sample.currentX += (gameplay.current?.tileX ?? 0) * weight
    sample.currentZ += (gameplay.current?.tileZ ?? 0) * weight
  }
}

function finalizeImmersion(sample: WaterSample): PlayerImmersion {
  if (sample.fraction <= 0) return PLAYER_DRY
  const inv = 1 / sample.fraction
  return {
    fraction: sample.fraction,
    surfaceY: sample.surfaceY,
    buoyancy: sample.buoyancy * inv,
    speedFactor: sample.speedFactor * inv,
    currentX: sample.currentX * inv,
    currentZ: sample.currentZ * inv,
  }
}

// Cardinal translation overlaps at most two columns. During an atomic roll
// this upright approximation is diagnostic only; forces wait for commitment.
export function playerSampleImmersion(
  world: WorldVoxelRollValidationContext,
  frame: Pick<PlayerFrame, "tilePosition" | "position" | "motion">
): PlayerImmersion {
  const sample = { ...PLAYER_DRY, speedFactor: 0 }
  sampleColumn(world, frame.tilePosition, frame.position, sample)
  const target =
    ("segment" in frame.motion && frame.motion.segment?.target) ||
    ("target" in frame.motion && frame.motion.target) ||
    null
  if (target) sampleColumn(world, target, frame.position, sample)
  return finalizeImmersion(sample)
}
