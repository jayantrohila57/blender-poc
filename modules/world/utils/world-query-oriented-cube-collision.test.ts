import { worldCreateRollValidationContext } from "@modules/world/utils/world-create-roll-validation-context"
import { worldQueryOrientedCubeIntersectsBlockingCollision } from "@modules/world/utils/world-query-oriented-cube-collision"
import { worldCreateIsolatedGameSession } from "@modules/world/utils/world-game-session"
import { Quaternion, Vector3 } from "@workspace/three"
import { describe, expect, it } from "vitest"

describe("worldQueryOrientedCubeIntersectsBlockingCollision", () => {
  it("detects overlap with a body-layer stone block", () => {
    const session = worldCreateIsolatedGameSession()
    session.volume.placeBlock({ cellX: 0, cellY: 0, cellZ: 0 }, "stone")
    const context = worldCreateRollValidationContext(session.createSnapshot())
    const position = new Vector3(0.5, 0.5, 0.5)
    const quaternion = new Quaternion()
    const halfSizeMeters = 0.5
    const minY = 0

    expect(
      worldQueryOrientedCubeIntersectsBlockingCollision(
        context,
        { position, quaternion, halfSizeMeters },
        minY
      )
    ).toBe(true)
  })

  it("detects when a cell corner sits inside the cube volume", () => {
    const session = worldCreateIsolatedGameSession()
    session.volume.placeBlock({ cellX: 1, cellY: 0, cellZ: 0 }, "stone")
    const context = worldCreateRollValidationContext(session.createSnapshot())
    const position = new Vector3(0.65, 0.5, 0.5)
    const quaternion = new Quaternion()

    expect(
      worldQueryOrientedCubeIntersectsBlockingCollision(
        context,
        { position, quaternion, halfSizeMeters: 0.5 },
        0
      )
    ).toBe(true)
  })

  it("detects grazing overlap with a neighbouring body cell", () => {
    const session = worldCreateIsolatedGameSession()
    session.volume.placeBlock({ cellX: 2, cellY: 0, cellZ: 0 }, "stone")
    const context = worldCreateRollValidationContext(session.createSnapshot())
    const position = new Vector3(1.6, 0.5, 0.5)
    const quaternion = new Quaternion()

    expect(
      worldQueryOrientedCubeIntersectsBlockingCollision(
        context,
        { position, quaternion, halfSizeMeters: 0.5 },
        0
      )
    ).toBe(true)
  })

  it("ignores floor-layer grass support under the cube", () => {
    const session = worldCreateIsolatedGameSession()
    const context = worldCreateRollValidationContext(session.createSnapshot())
    const position = new Vector3(0.5, 0.5, 0.5)
    const quaternion = new Quaternion()
    const halfSizeMeters = 0.5

    expect(
      worldQueryOrientedCubeIntersectsBlockingCollision(
        context,
        { position, quaternion, halfSizeMeters },
        0
      )
    ).toBe(false)
  })
})