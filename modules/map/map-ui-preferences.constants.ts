import type { MapCoverageSize } from "@modules/map/map.types"

export const MAP_UI_PREFERENCES_STORAGE_KEY = "cube.map.ui.preferences"
export const MAP_UI_PREFERENCES_VERSION = 2

export type MapViewportMode = "coverage" | "fit"

export type MapUiPreferences = Readonly<{
  version: number
  visible: boolean
  coverage: MapCoverageSize
  viewportMode: MapViewportMode
  showDebugOverlays: boolean
}>

export const MAP_UI_PREFERENCES_DEFAULT: MapUiPreferences = {
  version: MAP_UI_PREFERENCES_VERSION,
  visible: true,
  coverage: 20,
  viewportMode: "coverage",
  showDebugOverlays: false,
}
