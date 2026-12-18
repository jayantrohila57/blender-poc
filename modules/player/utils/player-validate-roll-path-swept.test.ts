import {
  playerRollPathMaxCornerDisplacementMeters,
  playerRollPathSegmentNeedsSubdivision,
  playerRollPathValidateSweptInterval,
  playerValidateRollPathSwept,
} from "@modules/player/utils/player-validate-roll-path-swept"
import { playerIsometricCardinalToTileDelta } from "@modules/player/utils/player-isometric-cardinal-to-tile-delta"
import { playerTileToWorldPosition } from "@modules/player/utils/player-tile-world-coordinates"
import { VOXEL_CUBE_BODY } from "@modules/voxel"
import {
  worldCreateIsolatedGameSession,
  worldCreateRollValidationContext,
} from "@modules/world"
import { WORLD_DEFAULT_SPAWN_TILE } from "@modules/world/world.constants"
import { WORLD_PLAYER_ROLL_PHYSICS } from "@modules/world/world-player-roll.constants"
import { Quaternion, Vector3 } from "@workspace/three"
import { describe, expect, it } from "vitest"

describe("playerValidateRollPathSwept", () => {
  it("accepts a flat-floor roll using adaptive subdivision", () => {
    const world = worldCreateRollValidationContext(
      worldCreateIsolatedGameSession().createSnapshot()
    )
    const delta = playerIsometricCardinalToTileDelta("up")
    expect(
      playerValidateRollPathSwept(
        world,
        playerTileToWorldPosition(WORLD_DEFAULT_SPAWN_TILE),
        new Quaternion(),
        VOXEL_CUBE_BODY.cubeHalfExtentMeters,
        new Vector3(delta.tileX, 0, delta.tileZ)
      )
    ).toBe(true)
  })

  it("rejects between-sample collisions caught only on a subdivided midpoint", () => {
    const session = worldCreateIsolatedGameSession()
    session.volume.placeBlock({ cellX: 0, cellY: 0, cellZ: 1 }, "stone")
    const world = worldCreateRollValidationContext(session.createSnapshot())
    const anchor = playerTileToWorldPosition({ tileX: 0, tileZ: 0 })
    const moveWorld = new Vector3(0, 0, 1)

    expect(
      playerRollPathValidateSweptInterval(
        world,
        anchor,
        new Quaternion(),
        VOXEL_CUBE_BODY.cubeHalfExtentMeters,
        moveWorld,
        0,
        Math.PI / 2,
        0
      )
    ).toBe(false)

    expect(
      playerValidateRollPathSwept(
        world,
        anchor,
        new Quaternion(),
        VOXEL_CUBE_BODY.cubeHalfExtentMeters,
        moveWorld
      )
    ).toBe(false)
  })

  it("reports zero displacement for identical arc endpoints", () => {
    const anchor = playerTileToWorldPosition(WORLD_DEFAULT_SPAWN_TILE)
    const angle = Math.PI / 6
    expect(
      playerRollPathMaxCornerDisplacementMeters(
        anchor,
        new Quaternion(),
        VOXEL_CUBE_BODY.cubeHalfExtentMeters,
        new Vector3(0, 0, 1),
        angle,
        angle
      )
    ).toBe(0)
  })

  it("stops subdividing at the configured depth cap", () => {
    const world = worldCreateRollValidationContext(
      worldCreateIsolatedGameSession().createSnapshot()
    )
    const anchor = playerTileToWorldPosition(WORLD_DEFAULT_SPAWN_TILE)
    const moveWorld = new Vector3(0, 0, 1)
    const angle = Math.PI / 4

    expect(
      playerRollPathSegmentNeedsSubdivision(
        anchor,
        new Quaternion(),
        VOXEL_CUBE_BODY.cubeHalfExtentMeters,
        moveWorld,
        0,
        angle,
        WORLD_PLAYER_ROLL_PHYSICS.sweptMaxSubdivisionDepth
      )
    ).toBe(false)
  })

  it("rejects intervals whose endpoints fail validation", () => {
    const session = worldCreateIsolatedGameSession()
    session.volume.placeBlock({ cellX: 0, cellY: 0, cellZ: 0 }, "stone")
    const world = worldCreateRollValidationContext(session.createSnapshot())
    const anchor = playerTileToWorldPosition({ tileX: 0, tileZ: 0 })

    expect(
      playerRollPathValidateSweptInterval(
        world,
        anchor,
        new Quaternion(),
        VOXEL_CUBE_BODY.cubeHalfExtentMeters,
        new Vector3(0, 0, 1),
        0,
        Math.PI / 2,
        0
      )
    ).toBe(false)
  })

  it("validates only the midpoint when the segment is already fine-grained", () => {
    const world = worldCreateRollValidationContext(
      worldCreateIsolatedGameSession().createSnapshot()
    )
    const anchor = playerTileToWorldPosition(WORLD_DEFAULT_SPAWN_TILE)
    const fineSpan = WORLD_PLAYER_ROLL_PHYSICS.sweptMinSegmentRadians * 0.5

    expect(
      playerRollPathValidateSweptInterval(
        world,
        anchor,
        new Quaternion(),
        VOXEL_CUBE_BODY.cubeHalfExtentMeters,
        new Vector3(0, 0, 1),
        0,
        fineSpan,
        0
      )
    ).toBe(true)
  })

  it("treats zero-length intervals as vacuously valid", () => {
    const world = worldCreateRollValidationContext(
      worldCreateIsolatedGameSession().createSnapshot()
    )
    const anchor = playerTileToWorldPosition(WORLD_DEFAULT_SPAWN_TILE)
    const mid = Math.PI / 4

    expect(
      playerRollPathValidateSweptInterval(
        world,
        anchor,
        new Quaternion(),
        VOXEL_CUBE_BODY.cubeHalfExtentMeters,
        new Vector3(0, 0, 1),
        mid,
        mid,
        0
      )
    ).toBe(true)
  })
})