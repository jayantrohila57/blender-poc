import type { SceneCanvasViewState } from "@modules/scene/scene.types"
import type { ThemeSceneColors } from "@modules/theme/theme.types"

export function sceneDeriveCanvasViewState(
  theme: ThemeSceneColors
): SceneCanvasViewState {
  if (theme.background === "transparent") {
    return { status: "loading" }
  }

  return { status: "ready", theme }
}
