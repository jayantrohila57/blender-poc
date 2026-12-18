import { playerValidateControlledRollPath } from "@modules/player/utils/player-validate-roll-path"
import { playerIsometricCardinalToTileDelta } from "@modules/player/utils/player-isometric-cardinal-to-tile-delta"
import { playerAddTileDelta, playerTileToWorldPosition } from "@modules/player/utils/player-tile-world-coordinates"
import { VOXEL_CUBE_BODY, voxelAddTileDelta } from "@modules/voxel"
import {
  worldCreateIsolatedGameSession,
  worldCreateRollValidationContext,
  worldDerivePlayableTileBounds,
} from "@modules/world"
import { WORLD_DEFAULT_SPAWN_TILE } from "@modules/world/world.constants"
import { Quaternion, Vector3 } from "@workspace/three"
import { describe, expect, it } from "vitest"

const half = VOXEL_CUBE_BODY.cubeHalfExtentMeters
const identity = new Quaternion()

function seededWorld() {
  return worldCreateRollValidationContext(
    worldCreateIsolatedGameSession().createSnapshot()
  )
}

describe("voxel-aware player roll validation", () => {
  it("allows rolls on the seeded flat floor", () => {
    const tile = WORLD_DEFAULT_SPAWN_TILE
    const delta = playerIsometricCardinalToTileDelta("up")
    expect(
      playerValidateControlledRollPath({
        anchor: playerTileToWorldPosition(tile),
        accumulatedQuaternion: identity,
        halfSizeMeters: half,
        moveWorld: new Vector3(delta.tileX, 0, delta.tileZ),
        targetTile: playerAddTileDelta(tile, delta),
        world: seededWorld(),
      })
    ).toBe(true)
  })

  it("rejects rolls into a solid body cell", () => {
    const session = worldCreateIsolatedGameSession()
    session.volume.placeBlock({ cellX: 1, cellY: 0, cellZ: 0 }, "stone")
    const world = worldCreateRollValidationContext(session.createSnapshot())
    const tile = { tileX: 0, tileZ: 0 }
    const delta = playerIsometricCardinalToTileDelta("right")
    expect(
      playerValidateControlledRollPath({
        anchor: playerTileToWorldPosition(tile),
        accumulatedQuaternion: identity,
        halfSizeMeters: half,
        moveWorld: new Vector3(delta.tileX, 0, delta.tileZ),
        targetTile: playerAddTileDelta(tile, delta),
        world,
      })
    ).toBe(false)
  })

  it("allows rolls past non-colliding water in the body layer", () => {
    const session = worldCreateIsolatedGameSession()
    session.volume.placeBlock({ cellX: 1, cellY: 0, cellZ: 0 }, "water")
    const world = worldCreateRollValidationContext(session.createSnapshot())
    const tile = { tileX: 0, tileZ: 0 }
    const delta = playerIsometricCardinalToTileDelta("right")
    expect(
      playerValidateControlledRollPath({
        anchor: playerTileToWorldPosition(tile),
        accumulatedQuaternion: identity,
        halfSizeMeters: half,
        moveWorld: new Vector3(delta.tileX, 0, delta.tileZ),
        targetTile: playerAddTileDelta(tile, delta),
        world,
      })
    ).toBe(true)
  })

  it("rejects rolls when headroom is blocked", () => {
    const session = worldCreateIsolatedGameSession()
    session.volume.placeBlock({ cellX: 1, cellY: 1, cellZ: 0 }, "stone")
    const world = worldCreateRollValidationContext(session.createSnapshot())
    const tile = { tileX: 0, tileZ: 0 }
    const delta = playerIsometricCardinalToTileDelta("right")
    expect(
      playerValidateControlledRollPath({
        anchor: playerTileToWorldPosition(tile),
        accumulatedQuaternion: identity,
        halfSizeMeters: half,
        moveWorld: new Vector3(delta.tileX, 0, delta.tileZ),
        targetTile: playerAddTileDelta(tile, delta),
        world,
      })
    ).toBe(false)
  })

  it("rejects rolls onto tiles without floor support", () => {
    const session = worldCreateIsolatedGameSession()
    session.volume.removeBlock({ cellX: 1, cellY: -1, cellZ: 0 })
    const world = worldCreateRollValidationContext(session.createSnapshot())
    const tile = { tileX: 0, tileZ: 0 }
    const delta = playerIsometricCardinalToTileDelta("right")
    expect(
      playerValidateControlledRollPath({
        anchor: playerTileToWorldPosition(tile),
        accumulatedQuaternion: identity,
        halfSizeMeters: half,
        moveWorld: new Vector3(delta.tileX, 0, delta.tileZ),
        targetTile: playerAddTileDelta(tile, delta),
        world,
      })
    ).toBe(false)
  })

  it("allows rolls to the outermost playable tiles", () => {
    const bounds = worldDerivePlayableTileBounds()
    const tile = { tileX: bounds.maxTileX - 1, tileZ: 0 }
    const delta = { tileX: 1, tileZ: 0 }
    expect(
      playerValidateControlledRollPath({
        anchor: playerTileToWorldPosition(tile),
        accumulatedQuaternion: identity,
        halfSizeMeters: half,
        moveWorld: new Vector3(delta.tileX, 0, delta.tileZ),
        targetTile: voxelAddTileDelta(tile, delta),
        world: seededWorld(),
      })
    ).toBe(true)
  })

  it("rejects rolls beyond playable bounds", () => {
    const bounds = worldDerivePlayableTileBounds()
    const tile = { tileX: bounds.maxTileX, tileZ: 0 }
    const delta = playerIsometricCardinalToTileDelta("right")
    expect(
      playerValidateControlledRollPath({
        anchor: playerTileToWorldPosition(tile),
        accumulatedQuaternion: identity,
        halfSizeMeters: half,
        moveWorld: new Vector3(delta.tileX, 0, delta.tileZ),
        targetTile: playerAddTileDelta(tile, delta),
        world: seededWorld(),
      })
    ).toBe(false)
  })

  it("uses the pinned snapshot when the live volume changes after validation starts", () => {
    const session = worldCreateIsolatedGameSession()
    const world = worldCreateRollValidationContext(session.createSnapshot())
    session.volume.placeBlock({ cellX: 1, cellY: 0, cellZ: 0 }, "stone")
    const tile = { tileX: 0, tileZ: 0 }
    const delta = playerIsometricCardinalToTileDelta("right")
    expect(
      playerValidateControlledRollPath({
        anchor: playerTileToWorldPosition(tile),
        accumulatedQuaternion: identity,
        halfSizeMeters: half,
        moveWorld: new Vector3(delta.tileX, 0, delta.tileZ),
        targetTile: playerAddTileDelta(tile, delta),
        world,
      })
    ).toBe(true)
  })

  it("allows rolls from negative tile coordinates on the seeded floor", () => {
    const tile = { tileX: -3, tileZ: -4 }
    const delta = playerIsometricCardinalToTileDelta("up")
    expect(
      playerValidateControlledRollPath({
        anchor: playerTileToWorldPosition(tile),
        accumulatedQuaternion: identity,
        halfSizeMeters: half,
        moveWorld: new Vector3(delta.tileX, 0, delta.tileZ),
        targetTile: playerAddTileDelta(tile, delta),
        world: seededWorld(),
      })
    ).toBe(true)
  })
})