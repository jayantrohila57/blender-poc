import { worldCreateRollValidationContext } from "@modules/world/utils/world-create-roll-validation-context"
import {
  worldQueryCellBlocksOrientedCube,
  worldQueryOrientedCubeIntersectsBlockingCollision,
} from "@modules/world/utils/world-query-oriented-cube-collision"
import { worldCreateIsolatedGameSession } from "@modules/world/utils/world-game-session"
import * as worldOrientedCubeMath from "@modules/world/utils/world-query-oriented-cube-math"
import { Quaternion, Vector3 } from "@workspace/three"
import { afterEach, describe, expect, it, vi } from "vitest"

describe("worldQueryOrientedCubeIntersectsBlockingCollision", () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })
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

  it("treats SAT separation as non-blocking for collision cells in the broadphase", () => {
    const session = worldCreateIsolatedGameSession()
    session.volume.placeBlock({ cellX: 1, cellY: 0, cellZ: 0 }, "stone")
    const context = worldCreateRollValidationContext(session.createSnapshot())
    vi.spyOn(
      worldOrientedCubeMath,
      "worldQueryOrientedCubeUnitCellOverlapDepth"
    ).mockReturnValue(null)
    const pose = {
      position: new Vector3(0.5, 0.5, 0.5),
      quaternion: new Quaternion(),
      halfSizeMeters: 0.5,
    }

    expect(
      worldQueryCellBlocksOrientedCube(
        context,
        pose,
        0,
        { cellX: 1, cellY: 0, cellZ: 0 }
      )
    ).toBe(false)
  })

  it("returns false when the cube is separated from collision cells", () => {
    const session = worldCreateIsolatedGameSession()
    session.volume.placeBlock({ cellX: 0, cellY: 0, cellZ: 0 }, "stone")
    const context = worldCreateRollValidationContext(session.createSnapshot())
    const position = new Vector3(1.52, 0.5, 0.5)
    const quaternion = new Quaternion()
    expect(
      worldQueryOrientedCubeIntersectsBlockingCollision(
        context,
        { position, quaternion, halfSizeMeters: 0.48 },
        0
      )
    ).toBe(false)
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