import type {
  MapConfiguration,
  MapLayerVisibility,
} from "@modules/map/map.types"

export const MAP_LAYER_IDS = [
  "terrain",
  "grid",
  "markers",
  "player",
  "camera",
  "labels",
] as const

export const MAP_MARKER_TYPES = [
  "player",
  "spawn",
  "destination",
  "checkpoint",
  "collectible",
  "interactive",
  "creature",
  "hazard",
  "waypoint",
] as const

export const MAP_DEFAULT_LAYER_VISIBILITY: MapLayerVisibility = {
  terrain: true,
  grid: true,
  markers: true,
  player: true,
  camera: true,
  labels: true,
}

export const MAP_CONFIGURATION_DEFAULT: MapConfiguration = {
  coverage: 20,
  gridOpacity: 0.35,
  elevationShadeStrength: 0.45,
  voidColor: "#0f1419",
  unloadedColor: "#3d4450",
  waterTint: "#3aa8ff",
  markerBaseRadiusPx: 4,
  minPixelsPerTile: 4,
  maxPixelsPerTile: 32,
  updateIntervalMs: 100,
  layerVisibility: MAP_DEFAULT_LAYER_VISIBILITY,
}

export const MAP_MARKER_DEFAULT_COLORS: Readonly<Record<string, string>> = {
  player: "#f5d547",
  spawn: "#6ee7a8",
  destination: "#f97316",
  checkpoint: "#38bdf8",
  collectible: "#e879f9",
  interactive: "#a3e635",
  creature: "#fb7185",
  hazard: "#ef4444",
  waypoint: "#c4b5fd",
}

export const MAP_MARKER_DEFAULT_ICONS: Readonly<Record<string, string>> = {
  player: "▲",
  spawn: "◎",
  destination: "◆",
  checkpoint: "✓",
  collectible: "★",
  interactive: "⚙",
  creature: "●",
  hazard: "⚠",
  waypoint: "⌖",
}

export const MAP_NORTH_LABEL = "N"
