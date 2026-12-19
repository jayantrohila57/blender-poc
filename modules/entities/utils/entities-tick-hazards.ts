import {
  type EntityRuntimeState,
  entitiesRuntimePatch,
  useEntitiesRuntime,
} from "@modules/entities/stores/entities-runtime-store"
import { gameplayApplyHazardDamage } from "@modules/gameplay/utils/gameplay-hazards"
import type { PlayerTilePosition } from "@modules/player/player.types"
import { VOXEL_BLOCK } from "@modules/voxel"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

const HAZARD_PERIOD_MS = 2_500

type FallingPiece = EntityRuntimeState["fallingCells"][number]

function simulateFallingPieces(
  volume: WorldGameSession["volume"],
  falling: readonly FallingPiece[],
  playerTile: PlayerTilePosition
): FallingPiece[] {
  const nextFalling: FallingPiece[] = []
  for (const piece of falling) {
    const below = { ...piece, cellY: piece.cellY - 1 }
    const belowId = volume.getBlockId(below)
    if (piece.cellY <= WORLD_FLOOR_CELL_Y + 1 || belowId !== VOXEL_BLOCK.AIR) {
      volume.removeBlock(piece)
      if (piece.cellX === playerTile.tileX && piece.cellZ === playerTile.tileZ)
        gameplayApplyHazardDamage("falling-object")
      continue
    }
    volume.removeBlock(piece)
    const moved = below
    volume.placeBlock(moved, VOXEL_BLOCK.STONE)
    nextFalling.push({
      cellX: moved.cellX,
      cellY: moved.cellY,
      cellZ: moved.cellZ,
      blockId: VOXEL_BLOCK.STONE,
    })
  }
  return nextFalling
}

export function entitiesTickFallingHazards(
  session: WorldGameSession,
  elapsedMs: number,
  playerTile: PlayerTilePosition
): void {
  const entry = useEntitiesRuntime
    .getState()
    .entities.find((e) => e.definition.kind === "hazard_spawner")
  if (!entry) return
  let elapsed = elapsedMs
  const { volume } = session
  const falling = [...entry.fallingCells]
  let nextLaneIndex = entry.waypointIndex
  const period = entry.definition.periodMs ?? HAZARD_PERIOD_MS
  if (elapsed >= period) {
    elapsed = 0
    const lanes = entry.definition.tiles
    const lane = lanes[entry.waypointIndex % lanes.length] ?? lanes[0]
    if (lane) {
      const spawnCell = {
        cellX: lane.tileX,
        cellY: WORLD_FLOOR_CELL_Y + 4,
        cellZ: lane.tileZ,
      }
      if (volume.getBlockId(spawnCell) === VOXEL_BLOCK.AIR) {
        volume.placeBlock(spawnCell, VOXEL_BLOCK.STONE)
        falling.push({
          cellX: spawnCell.cellX,
          cellY: spawnCell.cellY,
          cellZ: spawnCell.cellZ,
          blockId: VOXEL_BLOCK.STONE,
        })
      }
      if (lanes.length > 0)
        nextLaneIndex = (entry.waypointIndex + 1) % lanes.length
    }
  }
  const nextFalling = simulateFallingPieces(volume, falling, playerTile)
  entitiesRuntimePatch(entry.definition.id, {
    fallingCells: nextFalling,
    elapsedMs: elapsed,
    waypointIndex: nextLaneIndex,
  })
}
