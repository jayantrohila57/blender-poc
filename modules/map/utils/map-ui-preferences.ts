import type { MapCoverageSize } from "@modules/map/map.types"
import {
  MAP_UI_PREFERENCES_DEFAULT,
  MAP_UI_PREFERENCES_STORAGE_KEY,
  MAP_UI_PREFERENCES_VERSION,
  type MapUiPreferences,
  type MapViewportMode,
} from "@modules/map/map-ui-preferences.constants"

let preferences: MapUiPreferences = { ...MAP_UI_PREFERENCES_DEFAULT }
let cachedSnapshot: MapUiPreferences = { ...preferences }

export const mapUiPreferencesServerSnapshot: MapUiPreferences = {
  ...MAP_UI_PREFERENCES_DEFAULT,
}

const listeners = new Set<() => void>()

function emit(): void {
  cachedSnapshot = { ...preferences }
  for (const listener of listeners) {
    listener()
  }
}

function normalizeCoverage(value: number): MapCoverageSize {
  return value === 40 ? 40 : 20
}

export function mapUiPreferencesGetSnapshot(): MapUiPreferences {
  return cachedSnapshot
}

export function mapUiPreferencesSubscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function mapUiPreferencesLoadFromStorage(): void {
  if (typeof window === "undefined") return
  try {
    const raw = window.localStorage.getItem(MAP_UI_PREFERENCES_STORAGE_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw) as Partial<MapUiPreferences>
    if (parsed.version !== MAP_UI_PREFERENCES_VERSION) return
    preferences = {
      version: MAP_UI_PREFERENCES_VERSION,
      visible: parsed.visible !== false,
      coverage: normalizeCoverage(Number(parsed.coverage)),
      viewportMode: parsed.viewportMode === "fit" ? "fit" : "coverage",
      showDebugOverlays: parsed.showDebugOverlays === true,
    }
    emit()
  } catch {
    // ignore corrupt storage
  }
}

function persist(): void {
  if (typeof window === "undefined") return
  window.localStorage.setItem(
    MAP_UI_PREFERENCES_STORAGE_KEY,
    JSON.stringify(preferences)
  )
}

export function mapUiPreferencesSetVisible(visible: boolean): void {
  preferences = { ...preferences, visible }
  persist()
  emit()
}

export function mapUiPreferencesSetCoverage(coverage: MapCoverageSize): void {
  preferences = { ...preferences, coverage: normalizeCoverage(coverage) }
  persist()
  emit()
}

export function mapUiPreferencesToggleCoverage(): MapCoverageSize {
  const coverage: MapCoverageSize = preferences.coverage === 20 ? 40 : 20
  mapUiPreferencesSetCoverage(coverage)
  return coverage
}

export function mapUiPreferencesSetViewportMode(mode: MapViewportMode): void {
  preferences = { ...preferences, viewportMode: mode }
  persist()
  emit()
}

export function mapUiPreferencesToggleViewportMode(): MapViewportMode {
  const viewportMode: MapViewportMode =
    preferences.viewportMode === "fit" ? "coverage" : "fit"
  mapUiPreferencesSetViewportMode(viewportMode)
  return viewportMode
}

export function mapUiPreferencesSetShowDebugOverlays(show: boolean): void {
  preferences = { ...preferences, showDebugOverlays: show }
  persist()
  emit()
}
