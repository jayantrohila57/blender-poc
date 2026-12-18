import { sceneDeriveCanvasViewState } from "@modules/scene/utils/scene-derive-canvas-view-state"
import { describe, expect, it } from "vitest"

describe("sceneDeriveCanvasViewState", () => {
  it("loading until client ready", () => {
    expect(sceneDeriveCanvasViewState(false)).toEqual({ status: "loading" })
    expect(sceneDeriveCanvasViewState(true)).toEqual({ status: "ready" })
  })
})