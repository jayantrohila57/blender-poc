import { entitiesPathfindNextStep } from "@modules/entities/utils/entities-pathfind"
import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"
import type { PlayerTilePosition } from "@modules/player/player.types"
import { playerApplyWorldTranslation } from "@modules/player/utils/player-world-translation"
import { VOXEL_BLOCK, VOXEL_UNIT, type VoxelTileCoord } from "@modules/voxel"
import {
  type WorldGameSession,
  worldAcquireRollValidationContext,
} from "@modules/world"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"

const PLATFORM_PERIOD_MS = 1_800
const ELEVATOR_PERIOD_MS = 2_200
const WANDER_PERIOD_MS = 400

function cell(tile: VoxelTileCoord, cellY: number = WORLD_FLOOR_CELL_Y) {
  return { cellX: tile.tileX, cellY, cellZ: tile.tileZ }
}

function tileEquals(a: VoxelTileCoord, b: VoxelTileCoord): boolean {
  return a.tileX === b.tileX && a.tileZ === b.tileZ
}

function destinationFreeForPlatform(
  volume: WorldGameSession["volume"],
  toCell: ReturnType<typeof cell>,
  playerTile: PlayerTilePosition
): boolean {
  const id = volume.getBlockId(toCell)
  if (id === VOXEL_BLOCK.AIR || id === VOXEL_BLOCK.PLATFORM) return true
  if (
    toCell.cellX === playerTile.tileX &&
    toCell.cellZ === playerTile.tileZ &&
    id !== VOXEL_BLOCK.CRATE
  )
    return true
  return false
}

export function tickMovingPlatform(
  session: WorldGameSession,
  id: string,
  waypoints: readonly VoxelTileCoord[],
  waypointIndex: number,
  elapsedMs: number,
  playerTile: PlayerTilePosition
): {
  waypointIndex: number
  elapsedMs: number
  carryDelta: { x: number; y: number; z: number }
} {
  const carryDelta = { x: 0, y: 0, z: 0 }
  let nextElapsed = elapsedMs
  const nextIndex = waypointIndex
  if (nextElapsed < PLATFORM_PERIOD_MS)
    return { waypointIndex: nextIndex, elapsedMs: nextElapsed, carryDelta }
  const from = waypoints[waypointIndex]
  const to = waypoints[(waypointIndex + 1) % waypoints.length]
  if (!from || !to)
    return { waypointIndex: nextIndex, elapsedMs: nextElapsed, carryDelta }
  const { volume } = session
  const fromCell = cell(from)
  const toCell = cell(to)
  if (!destinationFreeForPlatform(volume, toCell, playerTile)) {
    return { waypointIndex: nextIndex, elapsedMs: 0, carryDelta }
  }
  nextElapsed = 0
  if (volume.getBlockId(fromCell) === VOXEL_BLOCK.PLATFORM) {
    volume.removeBlock(fromCell)
    volume.placeBlock(toCell, VOXEL_BLOCK.PLATFORM)
  }
  carryDelta.x = (to.tileX - from.tileX) * VOXEL_UNIT.cubeFootprintMeters
  carryDelta.z = (to.tileZ - from.tileZ) * VOXEL_UNIT.cubeFootprintMeters
  if (tileEquals(playerTile, from)) {
    playerApplyWorldTranslation(carryDelta)
  }
  gameplayPublish({ kind: "player.landed", detail: `platform:${id}` })
  return {
    waypointIndex: (waypointIndex + 1) % waypoints.length,
    elapsedMs: nextElapsed,
    carryDelta,
  }
}

export function tickElevator(
  session: WorldGameSession,
  id: string,
  shaft: VoxelTileCoord,
  floorCellY: readonly number[],
  floorIndex: number,
  targetFloorIndex: number,
  elapsedMs: number,
  playerTile: PlayerTilePosition
): { floorIndex: number; targetFloorIndex: number; elapsedMs: number } {
  let elapsed = elapsedMs
  let current = floorIndex
  const target = targetFloorIndex
  if (current !== target) {
    elapsed += 16
    if (elapsed >= ELEVATOR_PERIOD_MS) {
      const { volume } = session
      const prevY = floorCellY[current]
      const nextY = floorCellY[target]
      if (prevY !== undefined && nextY !== undefined) {
        const prevCell = cell(shaft, WORLD_FLOOR_CELL_Y + prevY)
        const nextCell = cell(shaft, WORLD_FLOOR_CELL_Y + nextY)
        volume.removeBlock(prevCell)
        if (volume.getBlockId(nextCell) === VOXEL_BLOCK.AIR)
          volume.placeBlock(nextCell, VOXEL_BLOCK.PLATFORM)
        const dy = (nextY - prevY) * VOXEL_UNIT.cubeFootprintMeters
        if (tileEquals(playerTile, shaft)) {
          playerApplyWorldTranslation({ x: 0, y: dy, z: 0 })
        }
      }
      current = target
      elapsed = 0
      gameplayPublish({ kind: "checkpoint.activate", detail: `elevator:${id}` })
    }
  }
  return { floorIndex: current, targetFloorIndex: target, elapsedMs: elapsed }
}

export function tickWanderer(
  session: WorldGameSession,
  wanderTile: VoxelTileCoord,
  goal: VoxelTileCoord,
  elapsedMs: number
): { wanderTile: VoxelTileCoord; elapsedMs: number } {
  let elapsed = elapsedMs
  if (elapsed < WANDER_PERIOD_MS) return { wanderTile, elapsedMs: elapsed }
  elapsed = 0
  const world = worldAcquireRollValidationContext(session)
  const step = entitiesPathfindNextStep(world, wanderTile, goal)
  if (!step) return { wanderTile, elapsedMs: elapsed }
  const { volume } = session
  const prev = cell(wanderTile)
  const next = cell(step)
  if (volume.getBlockId(prev) === VOXEL_BLOCK.COLLECTIBLE)
    volume.removeBlock(prev)
  volume.placeBlock(next, VOXEL_BLOCK.COLLECTIBLE)
  return { wanderTile: step, elapsedMs: elapsed }
}
