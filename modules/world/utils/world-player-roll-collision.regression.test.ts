import { playerComputeCubeCornerMinY } from "@modules/player/utils/player-compute-cube-roll-transform"
import { playerValidateControlledRollPath } from "@modules/player/utils/player-validate-roll-path"
import { playerIsometricCardinalToTileDelta } from "@modules/player/utils/player-isometric-cardinal-to-tile-delta"
import { playerAddTileDelta, playerTileToWorldPosition } from "@modules/player/utils/player-tile-world-coordinates"
import { VOXEL_CUBE_BODY } from "@modules/voxel"
import {
  worldAcquireActiveRollMutationLock,
  worldCreateIsolatedGameSession,
  worldCreateRollValidationContext,
  worldDerivePlayableTileBounds,
  worldQueryOrientedCubeIntersectsBlockingCollision,
  worldReleaseActiveRollMutationLock,
} from "@modules/world"
import { WORLD_DEFAULT_SPAWN_TILE, WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import { createWorldVoxelVolume } from "@modules/world/utils/world-create-voxel-volume"
import { worldResetActiveRollMutationPolicyForTests } from "@modules/world/utils/world-roll-mutation-policy"
import { worldQueryOrientedCubeIntersectsUnitCell } from "@modules/world/utils/world-query-oriented-cube-math"
import { Quaternion, Vector3 } from "@workspace/three"
import { afterEach, describe, expect, it } from "vitest"

const half = VOXEL_CUBE_BODY.cubeHalfExtentMeters

describe("Phase 07.4.1 collision regressions", () => {
  afterEach(() => {
    worldResetActiveRollMutationPolicyForTests()
  })

  it("blocks grazing contact on neighbouring body-layer stone", () => {
    const session = worldCreateIsolatedGameSession()
    session.volume.placeBlock({ cellX: 0, cellY: 0, cellZ: 1 }, "stone")
    const world = worldCreateRollValidationContext(session.createSnapshot())
    const pose = {
      position: new Vector3(0.5, 0.5, 0.65),
      quaternion: new Quaternion(),
      halfSizeMeters: half,
    }
    const minY = playerComputeCubeCornerMinY(
      pose.position,
      pose.quaternion,
      half
    )
    expect(
      worldQueryOrientedCubeIntersectsBlockingCollision(world, pose, minY)
    ).toBe(true)
  })

  it("rejects rolls with missing floor support cells", () => {
    const session = worldCreateIsolatedGameSession()
    session.volume.removeBlock({
      cellX: 1,
      cellY: WORLD_FLOOR_CELL_Y,
      cellZ: 0,
    })
    const world = worldCreateRollValidationContext(session.createSnapshot())
    const start = { tileX: 0, tileZ: 0 }
    const delta = playerIsometricCardinalToTileDelta("right")
    expect(
      playerValidateControlledRollPath({
        anchor: playerTileToWorldPosition(start),
        accumulatedQuaternion: new Quaternion(),
        halfSizeMeters: half,
        moveWorld: new Vector3(delta.tileX, 0, delta.tileZ),
        targetTile: playerAddTileDelta(start, delta),
        world,
      })
    ).toBe(false)
  })

  it("rejects rolls with overhead obstacles", () => {
    const session = worldCreateIsolatedGameSession()
    session.volume.placeBlock({ cellX: 0, cellY: 1, cellZ: 0 }, "stone")
    const world = worldCreateRollValidationContext(session.createSnapshot())
    const tile = WORLD_DEFAULT_SPAWN_TILE
    const delta = playerIsometricCardinalToTileDelta("up")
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

  it("blocks volume mutations during an active roll lock", () => {
    const volume = createWorldVoxelVolume()
    const revisionBefore = volume.getRevision()
    worldAcquireActiveRollMutationLock()
    volume.placeBlock({ cellX: 0, cellY: 0, cellZ: 0 }, "stone")
    volume.replaceBlock({ cellX: 1, cellY: 0, cellZ: 0 }, "stone")
    expect(volume.removeBlock({ cellX: 2, cellY: 0, cellZ: 0 })).toBe(false)
    expect(volume.getRevision()).toBe(revisionBefore)
    expect(volume.getBlockId({ cellX: 0, cellY: 0, cellZ: 0 })).toBe("air")
    worldReleaseActiveRollMutationLock()
    volume.placeBlock({ cellX: 0, cellY: 0, cellZ: 0 }, "stone")
    expect(volume.getBlockId({ cellX: 0, cellY: 0, cellZ: 0 })).toBe("stone")
  })

  it.each([
    ["minX", { tileX: -1, tileZ: 0 }],
    ["maxX", { tileX: 1, tileZ: 0 }],
    ["minZ", { tileX: 0, tileZ: -1 }],
    ["maxZ", { tileX: 0, tileZ: 1 }],
  ] as const)("rejects rolls leaving the %s playable boundary", (edge, delta) => {
    const bounds = worldDerivePlayableTileBounds()
    const tile =
      edge === "minX"
        ? { tileX: bounds.minTileX, tileZ: 0 }
        : edge === "maxX"
          ? { tileX: bounds.maxTileX, tileZ: 0 }
          : edge === "minZ"
            ? { tileX: 0, tileZ: bounds.minTileZ }
            : { tileX: 0, tileZ: bounds.maxTileZ }
    const world = worldCreateRollValidationContext(
      worldCreateIsolatedGameSession().createSnapshot()
    )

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

  it("detects edge–edge intersection via unit-cell SAT", () => {
    const pose = {
      position: new Vector3(1.51, 0.5, 0.5),
      quaternion: new Quaternion(),
      halfSizeMeters: half,
    }
    expect(
      worldQueryOrientedCubeIntersectsUnitCell(
        { cellX: 2, cellY: 0, cellZ: 0 },
        pose
      )
    ).toBe(true)
  })
})