import type { SceneCanvasPlacement } from "@workspace/three/modules/scene/scene.types"

export const SCENE_CANVAS_ROOT_ID = "scene-game-canvas-root" as const

export const SCENE_CANVAS_LAYOUT = {
  viewportHeight: "100dvh",
  planeSize: 100,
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
