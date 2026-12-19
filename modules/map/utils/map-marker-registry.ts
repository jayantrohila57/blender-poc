import {
  MAP_MARKER_DEFAULT_COLORS,
  MAP_MARKER_DEFAULT_ICONS,
} from "@modules/map/map.constants"
import type { MapMarker, MapMarkerType } from "@modules/map/map.types"
import { mapWorldToTile } from "@modules/map/utils/map-coordinates"
import type { VoxelWorldPosition } from "@modules/voxel"

export type MapMarkerInput = Readonly<{
  id: string
  type: MapMarkerType
  worldPosition: VoxelWorldPosition
  icon?: string
  color?: string
  label?: string
  visible?: boolean
  priority?: number
  layerId?: string
  metadata?: Readonly<Record<string, string | number | boolean>> | null
}>

export type MapMarkerRegistry = {
  register: (marker: MapMarkerInput) => MapMarker
  update: (id: string, patch: Partial<MapMarkerInput>) => MapMarker | null
  remove: (id: string) => boolean
  clear: (filter?: (marker: MapMarker) => boolean) => void
  get: (id: string) => MapMarker | null
  list: (options?: {
    types?: readonly MapMarkerType[]
    layerId?: string
    visibleOnly?: boolean
  }) => readonly MapMarker[]
}

export function mapCreateMarkerRegistry(): MapMarkerRegistry {
  const markers = new Map<string, MapMarker>()

  function build(input: MapMarkerInput): MapMarker {
    const tile = mapWorldToTile(input.worldPosition)
    return {
      id: input.id,
      type: input.type,
      worldPosition: input.worldPosition,
      tile,
      icon: input.icon ?? MAP_MARKER_DEFAULT_ICONS[input.type] ?? "•",
      color: input.color ?? MAP_MARKER_DEFAULT_COLORS[input.type] ?? "#ffffff",
      label: input.label ?? input.type,
      visible: input.visible ?? true,
      priority: input.priority ?? 0,
      layerId: input.layerId ?? "markers",
      metadata: input.metadata ?? null,
    }
  }

  return {
    register(input) {
      const marker = build(input)
      markers.set(marker.id, marker)
      return marker
    },
    update(id, patch) {
      const current = markers.get(id)
      if (!current) return null
      const merged = build({ ...current, ...patch, id })
      markers.set(id, merged)
      return merged
    },
    remove(id) {
      return markers.delete(id)
    },
    clear(filter) {
      if (!filter) {
        markers.clear()
        return
      }
      for (const [id, marker] of markers) {
        if (filter(marker)) markers.delete(id)
      }
    },
    get(id) {
      return markers.get(id) ?? null
    },
    list(options) {
      const types = options?.types
      const layerId = options?.layerId
      const visibleOnly = options?.visibleOnly ?? false
      const result: MapMarker[] = []
      for (const marker of markers.values()) {
        if (visibleOnly && !marker.visible) continue
        if (types && !types.includes(marker.type)) continue
        if (layerId && marker.layerId !== layerId) continue
        result.push(marker)
      }
      result.sort((a, b) => a.priority - b.priority)
      return result
    },
  }
}
