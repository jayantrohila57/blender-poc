import { playerValidateControlledRollPath } from "@modules/player/utils/player-validate-roll-path"
import { playerIsometricCardinalToTileDelta } from "@modules/player/utils/player-isometric-cardinal-to-tile-delta"
import { playerAddTileDelta, playerTileToWorldPosition } from "@modules/player/utils/player-tile-world-coordinates"
import { VOXEL_CUBE_BODY } from "@modules/voxel"
import {
  worldCreateIsolatedGameSession,
  worldCreateRollValidationContext,
  worldDerivePlayableTileBounds,
} from "@modules/world"
import { Quaternion, Vector3 } from "@workspace/three"
import { describe, expect, it } from "vitest"

const half = VOXEL_CUBE_BODY.cubeHalfExtentMeters

function defaultWorld() {
  return worldCreateRollValidationContext(
    worldCreateIsolatedGameSession().createSnapshot()
  )
}

describe("playerValidateControlledRollPath", () => {
  it("rejects rolls that intersect a body cell during the swept path", () => {
    const session = worldCreateIsolatedGameSession()
    session.volume.placeBlock({ cellX: 0, cellY: 0, cellZ: 1 }, "stone")
    const world = worldCreateRollValidationContext(session.createSnapshot())
    const tile = { tileX: 0, tileZ: 0 }
    const delta = { tileX: 0, tileZ: 1 }

    expect(
      playerValidateControlledRollPath({
        anchor: playerTileToWorldPosition(tile),
        accumulatedQuaternion: new Quaternion(),
        halfSizeMeters: half,
        moveWorld: new Vector3(delta.tileX, 0, delta.tileZ),
        targetTile: playerAddTileDelta(tile, delta),
        world,
      })
    ).toBe(false)
  })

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
        world: defaultWorld(),
      })
    ).toBe(true)
  })

  it("rejects rolls that clip below support during the path", () => {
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
        world: defaultWorld(),
      })
    ).toBe(false)
  })

  it("rejects rolls whose end pose does not match the target tile", () => {
    const anchor = playerTileToWorldPosition({ tileX: 0, tileZ: 0 })
    const moveWorld = new Vector3(0, 0, 1)

    expect(
      playerValidateControlledRollPath({
        anchor,
        accumulatedQuaternion: new Quaternion(),
        halfSizeMeters: half,
        moveWorld,
        targetTile: { tileX: 1, tileZ: 0 },
        world: defaultWorld(),
      })
    ).toBe(false)
  })

  it("rejects a roll that would leave the playfield", () => {
    const bounds = worldDerivePlayableTileBounds()
    const tile = { tileX: bounds.maxTileX, tileZ: 0 }
    const target = { tileX: bounds.maxTileX + 1, tileZ: 0 }
    const delta = {
      tileX: target.tileX - tile.tileX,
      tileZ: target.tileZ - tile.tileZ,
    }
    const anchor = playerTileToWorldPosition(tile)
    const moveWorld = new Vector3(delta.tileX, 0, delta.tileZ)

    expect(
      playerValidateControlledRollPath({
        anchor,
        accumulatedQuaternion: new Quaternion(),
        halfSizeMeters: half,
        moveWorld,
        targetTile: target,
        world: defaultWorld(),
      })
    ).toBe(false)
  })
})