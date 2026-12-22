import { VOXEL_UNIT, type VoxelTileCoord } from "@modules/voxel"
import { create } from "zustand"

export type WorldTrailDocument = Readonly<{
  visited: readonly VoxelTileCoord[]
  distanceMeters: number
}>

type TrailState = WorldTrailDocument & { active: boolean }
const empty: TrailState = { active: false, visited: [], distanceMeters: 0 }
export const useWorldTrail = create<TrailState>(() => empty)
let seen = new Set<string>()

function tileKey(tile: VoxelTileCoord) {
  return `${tile.tileX},${tile.tileZ}`
}

export function worldTrailReset(
  spawn?: VoxelTileCoord,
  saved?: WorldTrailDocument
) {
  const visited = saved?.visited ?? (spawn ? [{ ...spawn }] : [])
  seen = new Set(visited.map(tileKey))
  useWorldTrail.setState(
    {
      active: Boolean(spawn),
      visited,
      distanceMeters: saved?.distanceMeters ?? 0,
    },
    true
  )
}

/** Records a successfully traversed tile; revisits add distance but do not duplicate footprints. */
export function worldTrailRecord(
  previous: VoxelTileCoord,
  tile: VoxelTileCoord
) {
  const current = useWorldTrail.getState()
  if (!current.active) return
  const distance =
    Math.hypot(tile.tileX - previous.tileX, tile.tileZ - previous.tileZ) *
    VOXEL_UNIT.tileSizeMeters
  if (!distance) return
  const key = tileKey(tile)
  const isNew = !seen.has(key)
  seen.add(key)
  useWorldTrail.setState({
    visited: isNew ? [...current.visited, { ...tile }] : current.visited,
    distanceMeters: current.distanceMeters + distance,
  })
}

export function worldTrailSnapshot(): WorldTrailDocument | undefined {
  const { active, visited, distanceMeters } = useWorldTrail.getState()
  return active ? { visited, distanceMeters } : undefined
}
