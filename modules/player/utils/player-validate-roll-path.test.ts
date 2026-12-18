import { playerValidateControlledRollPath } from "@modules/player/utils/player-validate-roll-path"
import { playerIsometricCardinalToTileDelta } from "@modules/player/utils/player-isometric-cardinal-to-tile-delta"
import { playerAddTileDelta, playerTileToWorldPosition } from "@modules/player/utils/player-tile-world-coordinates"
import { VOXEL_CUBE_BODY } from "@modules/voxel"
import { Quaternion, Vector3 } from "@workspace/three"
import { describe, expect, it } from "vitest"

const half = VOXEL_CUBE_BODY.cubeHalfExtentMeters

describe("playerValidateControlledRollPath", () => {
  it("accepts a valid in-bounds roll toward the target tile", () => {
    const tile = { tileX: 0, tileZ: 0 }
    const delta = playerIsometricCardinalToTileDelta("up")
    const target = playerAddTileDelta(tile, delta)
    const anchor = playerTileToWorldPosition(tile)
    const moveWorld = new Vector3(delta.tileX, 0, delta.tileZ)

    expect(
      playerValidateControlledRollPath({
        anchor,
        accumulatedQuaternion: new Quaternion(),
        halfSizeMeters: half,
        moveWorld,
        targetTile: target,
      })
    ).toBe(true)
  })

  it("rejects rolls that clip below the ground during the path", () => {
    const tile = { tileX: 0, tileZ: 0 }
    const delta = playerIsometricCardinalToTileDelta("up")
    const anchor = { x: 0.5, y: 0.5, z: 0.5 }
    const moveWorld = new Vector3(delta.tileX, 0, delta.tileZ)
    const tilted = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0.6)

    expect(
      playerValidateControlledRollPath({
        anchor,
        accumulatedQuaternion: tilted,
        halfSizeMeters: half,
        moveWorld,
        targetTile: playerAddTileDelta(tile, delta),
      })
    ).toBe(false)
  })

  it("rejects a roll that would leave the playfield", () => {
    const tile = { tileX: 24, tileZ: 24 }
    const delta = playerIsometricCardinalToTileDelta("up")
    const target = playerAddTileDelta(tile, delta)
    const anchor = playerTileToWorldPosition(tile)
    const moveWorld = new Vector3(delta.tileX, 0, delta.tileZ)

    expect(
      playerValidateControlledRollPath({
        anchor,
        accumulatedQuaternion: new Quaternion(),
        halfSizeMeters: half,
        moveWorld,
        targetTile: target,
      })
    ).toBe(false)
  })
})