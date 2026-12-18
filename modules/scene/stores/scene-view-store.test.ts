import { SCENE_VIEW_ZOOM } from "@modules/scene/scene-view.constants"
import { useSceneViewStore } from "@modules/scene/stores/scene-view-store"
import { beforeEach, describe, expect, it } from "vitest"

describe("useSceneViewStore", () => {
  beforeEach(() => {
    useSceneViewStore.setState({ viewZoom: SCENE_VIEW_ZOOM.default })
  })

  it("clamps zoom and steps in/out", () => {
    useSceneViewStore.getState().setViewZoom(1e6)
    expect(useSceneViewStore.getState().viewZoom).toBe(SCENE_VIEW_ZOOM.max)

    useSceneViewStore.getState().setViewZoom(-1)
    expect(useSceneViewStore.getState().viewZoom).toBe(SCENE_VIEW_ZOOM.min)

    const before = useSceneViewStore.getState().viewZoom
    useSceneViewStore.getState().zoomIn()
    expect(useSceneViewStore.getState().viewZoom).toBeGreaterThan(before)

    useSceneViewStore.getState().zoomOut()
    useSceneViewStore.getState().resetViewZoom()
    expect(useSceneViewStore.getState().viewZoom).toBe(SCENE_VIEW_ZOOM.default)
  })
})