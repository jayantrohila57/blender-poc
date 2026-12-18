import { usePlayerStore } from "@modules/player/stores/player-store"
import { sceneViewportFocusVector } from "@modules/scene/utils/scene-viewport-focus"
import { beforeEach, describe, expect, it } from "vitest"

describe("sceneViewportFocusVector", () => {
  beforeEach(() => {
    usePlayerStore.setState({
      position: { x: 3, y: 0.5, z: -2 },
    } as ReturnType<typeof usePlayerStore.getState>)
  })

  it("copies the player store position into the target vector", () => {
    const focus = sceneViewportFocusVector()
    expect({ x: focus.x, y: focus.y, z: focus.z }).toEqual({
      x: 3,
      y: 0.5,
      z: -2,
    })
  })
})