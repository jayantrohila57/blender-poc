import type { ThemeSceneColors } from "@workspace/three/modules/theme/theme.types"

export type SceneCanvasError = {
  message: string
  code?: string
}

export type SceneCanvasViewState =
  | { status: "loading" }
  | { status: "error"; error: SceneCanvasError }
  | { status: "ready"; theme: ThemeSceneColors }

export type SceneCanvasPlacement = "viewport" | "inset"

export type SceneCanvasShellStyle = {
  position: "fixed"
  inset: number
  width: string
  height: string
  margin: number
  overflow: "hidden"
  backgroundColor: string
}
