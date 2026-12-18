import { SCENE_VIEW_ZOOM } from "@modules/scene/scene-view.constants"
import { sceneClampViewZoom } from "@modules/scene/utils/scene-clamp-view-zoom"
import { describe, expect, it } from "vitest"

describe("sceneClampViewZoom", () => {
  it("clamps to configured min/max", () => {
    expect(sceneClampViewZoom(SCENE_VIEW_ZOOM.min - 1)).toBe(SCENE_VIEW_ZOOM.min)
    expect(sceneClampViewZoom(SCENE_VIEW_ZOOM.max + 1)).toBe(SCENE_VIEW_ZOOM.max)
    expect(sceneClampViewZoom(2)).toBe(2)
  })
})