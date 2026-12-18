import { PLAYER_WORLD } from "@modules/player/player.constants"
import { PLAYER_PHYSICS } from "@modules/player/player-physics.constants"
import { playerComputeCubeRollTransform } from "@modules/player/utils/player-compute-cube-roll-transform"
import {
  playerDirectionalInputClear,
  playerDirectionalInputPeekPending,
  playerDirectionalInputSubmit,
  playerDirectionalInputTryConsumeWhenReady,
} from "@modules/player/utils/player-directional-input"
import { playerMovementAcceptsBufferedRoll } from "@modules/player/utils/player-movement-gate"
import { playerTileToWorldPosition } from "@modules/player/utils/player-tile-world-coordinates"
import { playerValidateControlledRollPath } from "@modules/player/utils/player-validate-roll-path"
import { VOXEL_CUBE_BODY, voxelAddTileDelta } from "@modules/voxel"
import {
  worldCreateIsolatedGameSession,
  worldCreateRollValidationContext,
} from "@modules/world"
import { Quaternion, Vector3 } from "@workspace/three"
import { describe, expect, it } from "vitest"

const HALF_PI = Math.PI / 2
const half = VOXEL_CUBE_BODY.cubeHalfExtentMeters
const identity = new Quaternion()

describe("movement stability regressions", () => {
  it("keeps pending input while movement is not idle", () => {
    playerDirectionalInputClear()
    playerDirectionalInputSubmit("up")

    expect(
      playerDirectionalInputTryConsumeWhenReady(
        () => playerMovementAcceptsBufferedRoll("settling"),
        () => true
      )
    ).toBeNull()
    expect(playerDirectionalInputPeekPending()).toBe("up")

    expect(
      playerDirectionalInputTryConsumeWhenReady(
        () => playerMovementAcceptsBufferedRoll("idle"),
        () => true
      )
    ).toBe("up")
  })

  it("advances exactly one tile per validated roll across repeated moves", () => {
    const world = worldCreateRollValidationContext(
      worldCreateIsolatedGameSession().createSnapshot()
    )
    let tile = { tileX: 0, tileZ: 0 }
    let anchor = playerTileToWorldPosition(tile)
    let accumulated = identity.clone()

    for (const delta of [
      { tileX: 1, tileZ: 0 },
      { tileX: 0, tileZ: 1 },
      { tileX: -1, tileZ: 0 },
    ]) {
      const targetTile = voxelAddTileDelta(tile, delta)
      const moveWorld = new Vector3(delta.tileX, 0, delta.tileZ)

      expect(
        playerValidateControlledRollPath({
          anchor,
          accumulatedQuaternion: accumulated,
          halfSizeMeters: half,
          moveWorld,
          targetTile,
          world,
        })
      ).toBe(true)

      const end = playerComputeCubeRollTransform({
        anchor,
        accumulatedQuaternion: accumulated,
        halfSizeMeters: half,
        moveWorld,
        rollAngleRadians: HALF_PI,
      })

      accumulated = end.quaternion.clone()
      tile = targetTile
      anchor = playerTileToWorldPosition(tile)

      expect(end.position.x).toBeCloseTo(anchor.x, 5)
      expect(end.position.z).toBeCloseTo(anchor.z, 5)
    }
  })

  it("rejects rolls whose geometry would land off the target tile", () => {
    const anchor = playerTileToWorldPosition({ tileX: 0, tileZ: 0 })
    const moveWorld = new Vector3(1, 0, 0)

    const world = worldCreateRollValidationContext(
      worldCreateIsolatedGameSession().createSnapshot()
    )
    expect(
      playerValidateControlledRollPath({
        anchor,
        accumulatedQuaternion: identity,
        halfSizeMeters: half,
        moveWorld,
        targetTile: { tileX: 0, tileZ: 1 },
        world,
      })
    ).toBe(false)
  })

  it("uses nominal roll speed while stabilizing", () => {
    expect(PLAYER_WORLD.moveSpeedMetersPerSecond).toBe(6)
    expect(PLAYER_PHYSICS.postRollSettlingPhysicsSteps).toBeGreaterThan(0)
  })
})
