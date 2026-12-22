import type { VoxelTileCoord } from "@modules/voxel"
import {
  type WorldPlayableTileBounds,
  worldTileIsInsidePlayableBounds,
} from "@modules/world/utils/world-derive-playable-tile-bounds"
import { create } from "zustand"

/** Data-driven, non-blocking horizontal area. Higher priority wins overlaps. */
export type WorldZoneDefinition = Readonly<{
  id: string
  name: string
  description: string
  bounds: WorldPlayableTileBounds
  color: string
  priority?: number
}>

export type WorldZoneDocument = Readonly<{ discoveredIds: readonly string[] }>
type ZoneEntry = Readonly<{
  id: string
  sequence: number
  firstDiscovery: boolean
}>
type ZoneState = Readonly<{
  definitions: readonly WorldZoneDefinition[]
  activeId: string | null
  discoveredIds: readonly string[]
  entry: ZoneEntry | null
}>

const empty: ZoneState = {
  definitions: [],
  activeId: null,
  discoveredIds: [],
  entry: null,
}
export const useWorldZones = create<ZoneState>(() => empty)
let sequence = 0
let previousTile: VoxelTileCoord | null = null

export function worldZoneAt(
  definitions: readonly WorldZoneDefinition[],
  tile: VoxelTileCoord
) {
  return definitions.find((zone) =>
    worldTileIsInsidePlayableBounds(tile, zone.bounds)
  )
}

export function worldZoneReset(
  definitions: readonly WorldZoneDefinition[] = [],
  initial?: VoxelTileCoord,
  saved?: WorldZoneDocument,
  previousVisits?: readonly VoxelTileCoord[]
) {
  previousTile = initial ?? null
  const ordered = [...definitions].sort(
    (a, b) => (b.priority ?? 0) - (a.priority ?? 0)
  )
  const active = initial ? worldZoneAt(ordered, initial) : undefined
  const discovered = new Set(
    saved?.discoveredIds.filter((id) => ordered.some((zone) => zone.id === id))
  )
  // Migrate older saves that already recorded their explored tiles.
  if (!saved && previousVisits)
    for (const tile of previousVisits) {
      const zone = worldZoneAt(ordered, tile)
      if (zone) discovered.add(zone.id)
    }
  const first = Boolean(active && !discovered.has(active.id))
  if (active) discovered.add(active.id)
  useWorldZones.setState(
    {
      definitions: ordered,
      activeId: active?.id ?? null,
      discoveredIds: [...discovered],
      entry:
        active && first && !saved && !previousVisits
          ? { id: active.id, sequence: ++sequence, firstDiscovery: true }
          : null,
    },
    true
  )
}

/** Zone transitions use committed tile positions, including airborne traversal. */
export function worldZoneObserve(tile: VoxelTileCoord) {
  const state = useWorldZones.getState()
  if (
    !state.definitions.length ||
    (previousTile?.tileX === tile.tileX && previousTile.tileZ === tile.tileZ)
  )
    return
  previousTile = { ...tile }
  const zone = worldZoneAt(state.definitions, tile)
  const activeId = zone?.id ?? null
  if (activeId === state.activeId) return
  const firstDiscovery = Boolean(zone && !state.discoveredIds.includes(zone.id))
  useWorldZones.setState({
    activeId,
    discoveredIds:
      zone && firstDiscovery
        ? [...state.discoveredIds, zone.id]
        : state.discoveredIds,
    entry: zone ? { id: zone.id, sequence: ++sequence, firstDiscovery } : null,
  })
}

export function worldZoneSnapshot(): WorldZoneDocument | undefined {
  const state = useWorldZones.getState()
  return state.definitions.length
    ? { discoveredIds: state.discoveredIds }
    : undefined
}
