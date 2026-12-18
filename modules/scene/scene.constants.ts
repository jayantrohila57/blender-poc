import { PLAYER_WORLD } from "@modules/player"
import type { SceneCanvasPlacement } from "@modules/scene/scene.types"
import { SCENE_CAMERA_CONFIGURATION } from "@modules/scene/scene-camera-config.constants"
import { SCENE_ISOMETRIC_CAMERA_RIG } from "@modules/scene/scene-isometric-camera.constants"
import { WORLD_LAYOUT } from "@modules/world"

export const SCENE_CANVAS_ROOT_ID = "scene-game-canvas-root" as const

export const SCENE_CANVAS_LAYOUT = {
  viewportHeight: "100dvh",
  /** @deprecated Use `groundSizeMeters` */
  planeSize: WORLD_LAYOUT.widthMeters,
  groundSizeMeters: WORLD_LAYOUT.widthMeters,
  groundDepthMeters: WORLD_LAYOUT.depthMeters,
  groundGridCellSizeMeters: WORLD_LAYOUT.tileSizeMeters,
  groundGridElevationMeters: WORLD_LAYOUT.gridElevationMeters,
  groundGridVisible: WORLD_LAYOUT.gridVisible,
} as const

const { x, y, z } = PLAYER_WORLD.initialPosition

export const SCENE_PLAYER = {
  sizeMeters: PLAYER_WORLD.sizeMeters,
  /** Box centre — bottom face rests on the ground (y = 0). */
  position: [x, y, z] as const,
} as const

/** Classic isometric angles: 45° yaw, ~35.264° elevation (arctan(1/√2)). */
export const SCENE_ISOMETRIC_CAMERA = {
  ...SCENE_ISOMETRIC_CAMERA_RIG,
  far: SCENE_CAMERA_CONFIGURATION.clip.far,
  /** Default; prefer `sceneIsometricFrustumHeightMeters()` for responsive ground fit. */
  frustumHeightMeters: SCENE_CAMERA_CONFIGURATION.frustumHeightMeters,
  lookAt: SCENE_PLAYER.position,
  near: SCENE_CAMERA_CONFIGURATION.clip.near,
} as const

/** @deprecated Isometric game uses `SCENE_ISOMETRIC_CAMERA`; orbit sandbox only. */
export const SCENE_CAMERA_CONTROLS = {
  dampingFactor: 0.08,
  far: SCENE_ISOMETRIC_CAMERA.far,
  fov: 50,
  initialPosition: [14, 11, 14] as const,
  maxDistance: 45,
  maxPolarAngleRadians: Math.PI / 2 - 0.08,
  minDistance: 4,
  minPolarAngleRadians: 0.12,
  near: SCENE_ISOMETRIC_CAMERA.near,
  target: SCENE_ISOMETRIC_CAMERA.lookAt,
} as const

export const SCENE_SHELL_STYLE = {
  position: "fixed",
  inset: 0,
  width: "100%",
  height: SCENE_CANVAS_LAYOUT.viewportHeight,
  margin: 0,
  overflow: "hidden",
  backgroundColor: "var(--background)",
} as const satisfies Record<string, string | number>

export const SCENE_INSET_SHELL_STYLE = {
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
  margin: 0,
  overflow: "hidden",
  backgroundColor: "var(--background)",
} as const satisfies Record<string, string | number>

export function sceneResolveShellStyle(placement: SceneCanvasPlacement) {
  return placement === "inset" ? SCENE_INSET_SHELL_STYLE : SCENE_SHELL_STYLE
}

export function sceneResolveErrorShellStyle(placement: SceneCanvasPlacement) {
  return {
    ...sceneResolveShellStyle(placement),
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "1.5rem",
    color: "var(--foreground)",
  } as const satisfies Record<string, string | number>
}

export const SCENE_SKELETON_SHIMMER_STYLE = {
  width: "100%",
  height: "100%",
  backgroundColor: "var(--muted)",
  opacity: 0.35,
} as const satisfies Record<string, string | number>

export const SCENE_ERROR_SHELL_STYLE = {
  ...SCENE_SHELL_STYLE,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "1.5rem",
  color: "var(--foreground)",
} as const satisfies Record<string, string | number>
