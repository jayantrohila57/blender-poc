import type { SceneCanvasViewState } from "@modules/scene/scene.types"

export function sceneDeriveCanvasViewState(
  clientReady: boolean
): SceneCanvasViewState {
  if (!clientReady) {
    return { status: "loading" }
  }

  return { status: "ready" }
}
