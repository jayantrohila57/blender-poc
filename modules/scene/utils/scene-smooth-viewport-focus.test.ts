import {
  sceneResolveViewportFocusGoal,
  sceneSmoothViewportFocus,
} from "@modules/scene/utils/scene-smooth-viewport-focus"
import { Vector3 } from "@workspace/three"
import { describe, expect, it } from "vitest"

describe("sceneSmoothViewportFocus", () => {
  it("locks focus Y during scripted movement when enabled", () => {
    const source = new Vector3(1, 1.2, 2)
    const goal = new Vector3()
    sceneResolveViewportFocusGoal({
      holdRestingCenterHeightDuringScriptedMovement: true,
      movementState: "rolling",
      restingCenterHeightMeters: 0.5,
      source,
      target: goal,
    })
    expect(goal.y).toBe(0.5)
    expect(goal.x).toBe(1)
  })

  it("keeps vertical bob when resting height lock is disabled", () => {
    const goal = new Vector3()
    sceneResolveViewportFocusGoal({
      holdRestingCenterHeightDuringScriptedMovement: false,
      movementState: "rolling",
      restingCenterHeightMeters: 0.5,
      source: new Vector3(0, 1.1, 0),
      target: goal,
    })
    expect(goal.y).toBe(1.1)
  })

  it("passes source Y through while idle", () => {
    const goal = new Vector3()
    sceneResolveViewportFocusGoal({
      holdRestingCenterHeightDuringScriptedMovement: true,
      movementState: "idle",
      restingCenterHeightMeters: 0.5,
      source: new Vector3(0, 0.55, 0),
      target: goal,
    })
    expect(goal.y).toBe(0.55)
  })

  it("eases current toward goal over time", () => {
    const current = new Vector3(0, 0, 0)
    const goal = new Vector3(10, 0, 0)
    sceneSmoothViewportFocus({
      current,
      deltaSeconds: 0.1,
      focusSmoothingPerSecond: 5,
      goal,
    })
    expect(current.x).toBeGreaterThan(0)
    expect(current.x).toBeLessThan(10)
  })
})