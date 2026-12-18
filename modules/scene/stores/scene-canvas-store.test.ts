import { ENVIRONMENT_GAME_CSS_VAR } from "@modules/environment/environment-game-css.constants"
import { environmentApplyGameCssVars } from "@modules/environment/utils/environment-apply-game-css-vars"
import { useSceneCanvasStore } from "@modules/scene/stores/scene-canvas-store"
import { beforeEach, describe, expect, it } from "vitest"

// @vitest-environment happy-dom

describe("useSceneCanvasStore", () => {
  beforeEach(() => {
    useSceneCanvasStore.setState({
      placement: "viewport",
      clientReady: false,
      error: null,
      viewState: { status: "loading" },
    })
    environmentApplyGameCssVars(document.documentElement)
  })

  it("marks client ready and reads game tokens", () => {
    useSceneCanvasStore.getState().markClientReady()
    const state = useSceneCanvasStore.getState()
    expect(state.clientReady).toBe(true)
    expect(state.viewState).toEqual({ status: "ready" })
    expect(state.gameEnvironment.canvasBackground).toBeTruthy()
  })

  it("does not double-mark ready", () => {
    useSceneCanvasStore.getState().markClientReady()
    const env = useSceneCanvasStore.getState().gameEnvironment
    useSceneCanvasStore.getState().markClientReady()
    expect(useSceneCanvasStore.getState().gameEnvironment).toBe(env)
  })

  it("surfaces errors in view state", () => {
    const error = { code: "webgl", message: "failed" } as const
    useSceneCanvasStore.getState().setError(error)
    expect(useSceneCanvasStore.getState().viewState).toEqual({
      status: "error",
      error,
    })
    useSceneCanvasStore.getState().resetError()
    expect(useSceneCanvasStore.getState().viewState).toEqual({
      status: "loading",
    })
  })

  it("syncs game environment from document", () => {
    document.documentElement.style.setProperty(
      ENVIRONMENT_GAME_CSS_VAR.ambientLightIntensity,
      "0.42"
    )
    useSceneCanvasStore.getState().syncGameEnvironmentFromDocument()
    expect(
      useSceneCanvasStore.getState().gameEnvironment.ambientLightIntensity
    ).toBeCloseTo(0.42)
  })

  it("updates placement", () => {
    useSceneCanvasStore.getState().setPlacement("inset")
    expect(useSceneCanvasStore.getState().placement).toBe("inset")
  })
})