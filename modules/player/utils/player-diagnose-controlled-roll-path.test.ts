import { playerDiagnoseControlledRollPath } from "@modules/player/utils/player-diagnose-controlled-roll-path"
import { playerIsometricCardinalToTileDelta } from "@modules/player/utils/player-isometric-cardinal-to-tile-delta"
import {
  playerAddTileDelta,
  playerTileToWorldPosition,
} from "@modules/player/utils/player-tile-world-coordinates"
import { VOXEL_CUBE_BODY } from "@modules/voxel"
import {
  worldCreateIsolatedGameSession,
  worldCreateRollValidationContext,
  worldDerivePlayableTileBounds,
} from "@modules/world"
import { Quaternion, Vector3 } from "@workspace/three"
import { describe, expect, it } from "vitest"

const half = VOXEL_CUBE_BODY.cubeHalfExtentMeters

describe("playerDiagnoseControlledRollPath", () => {
  it("rejects out-of-bounds targets as not traversable", () => {
    const world = worldCreateRollValidationContext(
      worldCreateIsolatedGameSession().createSnapshot()
    )
    const bounds = worldDerivePlayableTileBounds()
    const tile = { tileX: 0, tileZ: 0 }

    const diagnosis = playerDiagnoseControlledRollPath({
      anchor: playerTileToWorldPosition(tile),
      accumulatedQuaternion: new Quaternion(),
      halfSizeMeters: half,
      moveWorld: new Vector3(1, 0, 0),
      targetTile: { tileX: bounds.maxTileX + 2, tileZ: 0 },
      world,
    })

    expect(diagnosis.accepted).toBe(false)
    expect(diagnosis.reason).toBe("target-not-traversable")
    expect(diagnosis.stats.sampledPoseCount).toBe(0)
  })

  it("rejects blocked swept paths", () => {
    const session = worldCreateIsolatedGameSession()
    session.volume.placeBlock({ cellX: 0, cellY: 1, cellZ: 0 }, "stone")
    const world = worldCreateRollValidationContext(session.createSnapshot())
    const tile = { tileX: 0, tileZ: 0 }
    const delta = playerIsometricCardinalToTileDelta("up")
    const targetTile = playerAddTileDelta(tile, delta)

    const diagnosis = playerDiagnoseControlledRollPath({
      anchor: playerTileToWorldPosition(tile),
      accumulatedQuaternion: new Quaternion(),
      halfSizeMeters: half,
      moveWorld: new Vector3(delta.tileX, 0, delta.tileZ),
      targetTile,
      world,
    })

    expect(diagnosis.accepted).toBe(false)
    expect(diagnosis.reason).toBe("path-blocked")
    expect(diagnosis.stats.sampledPoseCount).toBeGreaterThan(0)
  })
})