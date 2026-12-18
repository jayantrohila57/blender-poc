import { worldCreateRollValidationContext } from "@modules/world/utils/world-create-roll-validation-context"
import { worldCreateIsolatedGameSession } from "@modules/world/utils/world-game-session"
import {
  worldQueryBottomFootprintColumnKeys,
  worldQueryCubeHasSupportAtMinY,
  worldQueryMinSupportTopUnderCube,
} from "@modules/world/utils/world-query-support-under-cube"
import { Quaternion, Vector3 } from "@workspace/three"
import { describe, expect, it } from "vitest"

describe("worldQueryCubeHasSupportAtMinY", () => {
  it("accepts the resting cube on seeded grass", () => {
    const context = worldCreateRollValidationContext(
      worldCreateIsolatedGameSession().createSnapshot()
    )
    const position = new Vector3(0.5, 0.5, 0.5)
    const quaternion = new Quaternion()
    expect(
      worldQueryCubeHasSupportAtMinY(context, position, quaternion, 0.5, 0)
    ).toBe(true)
  })

  it("adds the centre column when no corner reaches the sample height", () => {
    const keys = worldQueryBottomFootprintColumnKeys(
      new Vector3(4.5, 0.5, 0.5),
      new Quaternion(),
      0.5,
      -1
    )
    expect(keys.has("4,0")).toBe(true)
    expect(keys.size).toBe(1)
  })

  it("falls back to the centre column when all corners sit above the sample height", () => {
    const context = worldCreateRollValidationContext(
      worldCreateIsolatedGameSession().createSnapshot()
    )
    expect(
      worldQueryMinSupportTopUnderCube(
        context,
        new Vector3(0.5, 0.5, 0.5),
        new Quaternion(),
        0.5,
        10
      )
    ).toBe(0)
  })

  it("falls back to the centre column when no corner sits at the minimum height", () => {
    const context = worldCreateRollValidationContext(
      worldCreateIsolatedGameSession().createSnapshot()
    )
    const position = new Vector3(0.5, 2, 0.5)
    const quaternion = new Quaternion()
    expect(
      worldQueryCubeHasSupportAtMinY(context, position, quaternion, 0.5, 1.5)
    ).toBe(true)
  })

  it("rejects missing support on playable tiles", () => {
    const session = worldCreateIsolatedGameSession()
    session.volume.removeBlock({ cellX: 0, cellY: -1, cellZ: 0 })
    const context = worldCreateRollValidationContext(session.createSnapshot())
    const position = new Vector3(0.5, 0.5, 0.5)
    const quaternion = new Quaternion()
    expect(
      worldQueryCubeHasSupportAtMinY(context, position, quaternion, 0.5, 0)
    ).toBe(false)
  })

  it("ignores support probes outside playable bounds during roll arcs", () => {
    const context = worldCreateRollValidationContext(
      worldCreateIsolatedGameSession().createSnapshot()
    )
    const position = new Vector3(9.7, 0.55, 0.5)
    const quaternion = new Quaternion().setFromAxisAngle(
      new Vector3(0, 0, 1),
      0.35
    )
    expect(
      worldQueryCubeHasSupportAtMinY(context, position, quaternion, 0.5, 0.01)
    ).toBe(true)
  })
})
