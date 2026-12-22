import { VOXEL_UNIT, type VoxelTileCoord } from "@modules/voxel"
import { create } from "zustand"

export type WorldTrailFlight = readonly VoxelTileCoord[]

export type WorldTrailDocument = Readonly<{
  visited: readonly VoxelTileCoord[]
  distanceMeters: number
  jumps?: readonly WorldTrailFlight[]
}>

type TrailState = WorldTrailDocument & {
  active: boolean
  authored: boolean
  jumps: readonly WorldTrailFlight[]
  flight: WorldTrailFlight | null
}
const empty: TrailState = {
  active: false,
  authored: false,
  visited: [],
  distanceMeters: 0,
  jumps: [],
  flight: null,
}
export const useWorldTrail = create<TrailState>(() => empty)
let seen = new Set<string>()

function tileKey(tile: VoxelTileCoord) {
  return `${tile.tileX},${tile.tileZ}`
}

export function worldTrailReset(
  spawn?: VoxelTileCoord,
  saved?: WorldTrailDocument,
  authored = false
) {
  const visited = saved?.visited ?? (spawn ? [{ ...spawn }] : [])
  seen = new Set(visited.map(tileKey))
  useWorldTrail.setState(
    {
      active: Boolean(spawn),
      authored,
      visited,
      distanceMeters: saved?.distanceMeters ?? 0,
      jumps: saved?.jumps ?? [],
      flight: null,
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

function appendFlightTile(
  flight: WorldTrailFlight,
  tile: VoxelTileCoord
): WorldTrailFlight {
  const last = flight.at(-1)
  return last && tileKey(last) === tileKey(tile)
    ? flight
    : [...flight, { ...tile }]
}

/** Flight tiles are map-only; they are never counted as ground footprints. */
export function worldTrailTrackFlight(
  origin: VoxelTileCoord,
  currentTile: VoxelTileCoord
) {
  const current = useWorldTrail.getState()
  if (!current.active) return
  const flight = appendFlightTile(
    current.flight ?? [{ ...origin }],
    currentTile
  )
  if (flight !== current.flight) useWorldTrail.setState({ flight })
}

export function worldTrailCancelFlight() {
  if (useWorldTrail.getState().flight) useWorldTrail.setState({ flight: null })
}

export function worldTrailFinishFlight(tile: VoxelTileCoord) {
  const current = useWorldTrail.getState()
  if (!current.active || !current.flight) return
  const flight = appendFlightTile(current.flight, tile)
  let distance = 0
  for (let index = 1; index < flight.length; index++) {
    const from = flight[index - 1]
    const to = flight[index]
    if (from && to)
      distance +=
        Math.hypot(to.tileX - from.tileX, to.tileZ - from.tileZ) *
        VOXEL_UNIT.tileSizeMeters
  }
  const key = tileKey(tile)
  const isNew = !seen.has(key)
  seen.add(key)
  useWorldTrail.setState({
    flight: null,
    jumps: [...current.jumps, flight],
    visited: isNew ? [...current.visited, { ...tile }] : current.visited,
    distanceMeters: current.distanceMeters + distance,
  })
}

export function worldTrailSnapshot(): WorldTrailDocument | undefined {
  const { active, visited, distanceMeters, jumps } = useWorldTrail.getState()
  return active ? { visited, distanceMeters, jumps } : undefined
}
