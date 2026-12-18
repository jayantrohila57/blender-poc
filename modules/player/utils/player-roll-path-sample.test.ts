import { playerRollPathSampleAllowsPose } from "@modules/player/utils/player-roll-path-sample"
import {
  playerComputeCubeRollTransform,
} from "@modules/player/utils/player-compute-cube-roll-transform"
import { playerTileToWorldPosition } from "@modules/player/utils/player-tile-world-coordinates"
import { VOXEL_CUBE_BODY } from "@modules/voxel"
import {
  worldCreateIsolatedGameSession,
  worldCreateRollValidationContext,
} from "@modules/world"
import { Quaternion, Vector3 } from "@workspace/three"
import { describe, expect, it } from "vitest"

describe("playerRollPathSampleAllowsPose", () => {
  it("rejects a pose that intersects a body-layer block", () => {
    const session = worldCreateIsolatedGameSession()
    session.volume.placeBlock({ cellX: 0, cellY: 0, cellZ: 0 }, "stone")
    const world = worldCreateRollValidationContext(session.createSnapshot())
    const half = VOXEL_CUBE_BODY.cubeHalfExtentMeters
    const anchor = playerTileToWorldPosition({ tileX: 0, tileZ: 0 })
    const moveWorld = new Vector3(0, 0, 1)
    const { position, quaternion } = playerComputeCubeRollTransform({
      anchor,
      accumulatedQuaternion: new Quaternion(),
      halfSizeMeters: half,
      moveWorld,
      rollAngleRadians: 0,
    })

    expect(
      playerRollPathSampleAllowsPose(world, half, position, quaternion)
    ).toBe(false)
  })

  it("accepts a pose on the seeded floor", () => {
    const world = worldCreateRollValidationContext(
      worldCreateIsolatedGameSession().createSnapshot()
    )
    const half = VOXEL_CUBE_BODY.cubeHalfExtentMeters
    const anchor = playerTileToWorldPosition({ tileX: 0, tileZ: 0 })
    expect(
      playerRollPathSampleAllowsPose(
        world,
        half,
        new Vector3(anchor.x, anchor.y, anchor.z),
        new Quaternion()
      )
    ).toBe(true)
  })
})