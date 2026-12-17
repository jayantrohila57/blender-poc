import type { SceneCanvasViewState } from "@workspace/three/modules/scene/scene.types"
import type { ThemeSceneColors } from "@workspace/three/modules/theme/theme.types"

export function sceneDeriveCanvasViewState(
  theme: ThemeSceneColors
): SceneCanvasViewState {
  if (theme.background === "transparent") {
    return { status: "loading" }
  }

  return { status: "ready", theme }
}
