import { playerPeekRollValidationDiagnostic } from "@modules/player/utils/player-roll-validation-diagnostics"
import { playerResetRollValidationDiagnosticsForTests } from "@modules/player/utils/player-roll-validation-diagnostics"
import { playerRunControlledRollPathValidation } from "@modules/player/utils/player-run-roll-validation-with-diagnostics"
import { playerTileToWorldPosition } from "@modules/player/utils/player-tile-world-coordinates"
import { VOXEL_CUBE_BODY } from "@modules/voxel"
import {
  worldCreateIsolatedGameSession,
  worldCreateRollValidationContext,
} from "@modules/world"
import { Quaternion, Vector3 } from "@workspace/three"
import { afterEach, describe, expect, it } from "vitest"

describe("playerRunControlledRollPathValidation", () => {
  afterEach(() => {
    playerResetRollValidationDiagnosticsForTests()
  })

  it("records timing and stats for an accepted roll", () => {
    const session = worldCreateIsolatedGameSession()
    const world = worldCreateRollValidationContext(session.createSnapshot())
    const startTile = { tileX: 0, tileZ: 0 }
    const targetTile = { tileX: 1, tileZ: 0 }

    const accepted = playerRunControlledRollPathValidation({
      anchor: playerTileToWorldPosition(startTile),
      accumulatedQuaternion: new Quaternion(),
      halfSizeMeters: VOXEL_CUBE_BODY.cubeHalfExtentMeters,
      moveWorld: new Vector3(1, 0, 0),
      startTile,
      targetTile,
      world,
    })

    expect(accepted).toBe(true)
    const diagnostic = playerPeekRollValidationDiagnostic()
    expect(diagnostic?.accepted).toBe(true)
    expect(diagnostic?.worldRevision).toBe(world.revision)
    expect(diagnostic?.stats.sampledPoseCount).toBeGreaterThan(0)
    expect(diagnostic?.durationMs).toBeGreaterThanOrEqual(0)
  })
})