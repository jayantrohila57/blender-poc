import type { VoxelTileCoord } from "@modules/voxel"
import {
  VOXEL_CUBE_BODY,
  VOXEL_FACE_NEGATIVE_X,
  VOXEL_FACE_NEGATIVE_Z,
  VOXEL_FACE_POSITIVE_X,
  VOXEL_FACE_POSITIVE_Z,
  voxelAddTileDelta,
  voxelTileToWorldPosition,
} from "@modules/voxel"
import {
  type WorldVoxelRollValidationContext,
  worldQueryTileSupportTopYMeters,
} from "@modules/world"

const NEIGHBORS = [
  VOXEL_FACE_POSITIVE_X,
  VOXEL_FACE_NEGATIVE_X,
  VOXEL_FACE_POSITIVE_Z,
  VOXEL_FACE_NEGATIVE_Z,
] as const

function key(tile: VoxelTileCoord): string {
  return `${tile.tileX},${tile.tileZ}`
}

function tileFromKey(keyStr: string, fallback: VoxelTileCoord): VoxelTileCoord {
  const [tileX, tileZ] = keyStr.split(",").map(Number)
  return {
    tileX: tileX ?? fallback.tileX,
    tileZ: tileZ ?? fallback.tileZ,
  }
}

function walkable(
  world: WorldVoxelRollValidationContext,
  tile: VoxelTileCoord
): boolean {
  const feet =
    worldQueryTileSupportTopYMeters(world, tile) ??
    voxelTileToWorldPosition(tile).y - VOXEL_CUBE_BODY.cubeHalfExtentMeters
  return Number.isFinite(feet)
}

function nextStepFromParents(
  parent: Map<string, string | null>,
  startKey: string,
  goalKey: string,
  fallback: VoxelTileCoord
): VoxelTileCoord | null {
  let cursor = goalKey
  let prev = parent.get(cursor) ?? null
  while (prev && prev !== startKey) {
    cursor = prev
    prev = parent.get(cursor) ?? null
  }
  if (prev !== startKey) return null
  return tileFromKey(cursor, fallback)
}

function enqueueNeighbors(
  world: WorldVoxelRollValidationContext,
  current: VoxelTileCoord,
  parent: Map<string, string | null>,
  queue: VoxelTileCoord[]
): void {
  for (const delta of NEIGHBORS) {
    const next = voxelAddTileDelta(current, delta)
    const nextKey = key(next)
    if (parent.has(nextKey)) continue
    if (!walkable(world, next)) continue
    parent.set(nextKey, key(current))
    queue.push(next)
  }
}

export function entitiesPathfindNextStep(
  world: WorldVoxelRollValidationContext,
  from: VoxelTileCoord,
  goal: VoxelTileCoord,
  maxNodes = 256
): VoxelTileCoord | null {
  if (from.tileX === goal.tileX && from.tileZ === goal.tileZ) return null
  const startKey = key(from)
  const goalKey = key(goal)
  const queue: VoxelTileCoord[] = [{ ...from }]
  const parent = new Map<string, string | null>([[startKey, null]])
  let visited = 0
  while (queue.length > 0 && visited < maxNodes) {
    const current = queue.shift()
    if (!current) break
    visited++
    if (key(current) === goalKey) {
      return nextStepFromParents(parent, startKey, goalKey, from)
    }
    enqueueNeighbors(world, current, parent, queue)
  }
  return null
}
