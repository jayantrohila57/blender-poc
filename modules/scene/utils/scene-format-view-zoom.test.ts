import { SCENE_VIEW_ZOOM } from "@modules/scene/scene-view.constants"
import { sceneFormatViewZoomPercent } from "@modules/scene/utils/scene-format-view-zoom"
import { describe, expect, it } from "vitest"

describe("sceneFormatViewZoomPercent", () => {
  it("shows 100% at the viewport baseline zoom", () => {
    expect(sceneFormatViewZoomPercent(SCENE_VIEW_ZOOM.default)).toBe("100%")
  })

  it("maps half and max zoom to 50% and 250% UI scale", () => {
    expect(sceneFormatViewZoomPercent(SCENE_VIEW_ZOOM.min)).toBe("50%")
    expect(sceneFormatViewZoomPercent(SCENE_VIEW_ZOOM.max)).toBe("250%")
  })
})
