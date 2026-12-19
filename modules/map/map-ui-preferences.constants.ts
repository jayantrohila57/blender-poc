import type { MapCoverageSize } from "@modules/map/map.types"

export const MAP_UI_PREFERENCES_STORAGE_KEY = "cube.map.ui.preferences"
export const MAP_UI_PREFERENCES_VERSION = 1

export type MapUiPreferences = Readonly<{
  version: number
  visible: boolean
  coverage: MapCoverageSize
}>

export const MAP_UI_PREFERENCES_DEFAULT: MapUiPreferences = {
  version: MAP_UI_PREFERENCES_VERSION,
  visible: true,
  coverage: 20,
}
