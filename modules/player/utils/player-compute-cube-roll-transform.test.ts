import {
  playerComputeCubeCornerMinY,
  playerComputeCubeRollTransform,
} from "@modules/player/utils/player-compute-cube-roll-transform"
import {
  playerIsometricCardinalToTileDelta,
  playerTileDeltaToWorldDirection,
} from "@modules/player/utils/player-isometric-cardinal-to-tile-delta"
import {
  playerAddTileDelta,
  playerTileToWorldPosition,
} from "@modules/player/utils/player-tile-world-coordinates"
import {
  VOXEL_CUBE_BODY,
  VOXEL_UNIT,
  voxelWorldToTilePosition,
} from "@modules/voxel"
import { Quaternion, Vector3 } from "@workspace/three"
import { describe, expect, it } from "vitest"

const HALF_PI = Math.PI / 2
const half = VOXEL_CUBE_BODY.cubeHalfExtentMeters
const step = VOXEL_UNIT.tileSizeMeters
const groundY = 0
const identity = new Quaternion()

const rookMoves = [
  { name: "+X", move: new Vector3(1, 0, 0) },
  { name: "-X", move: new Vector3(-1, 0, 0) },
  { name: "+Z", move: new Vector3(0, 0, 1) },
  { name: "-Z", move: new Vector3(0, 0, -1) },
] as const

function restingCentre(tileX: number, tileZ: number) {
  return playerTileToWorldPosition({ tileX, tileZ })
}

describe("playerComputeCubeRollTransform", () => {
  it("uses fallback pivot when edge scan cannot score a leading edge", () => {
    const anchor = restingCentre(0, 0)
    const result = playerComputeCubeRollTransform({
      anchor,
      accumulatedQuaternion: identity,
      halfSizeMeters: 0,
      moveWorld: new Vector3(1, 0, 0),
      rollAngleRadians: HALF_PI,
    })
    expect(Number.isFinite(result.position.x)).toBe(true)
  })

  it("returns anchor pose when move vector has zero XZ length", () => {
    const anchor = restingCentre(0, 0)
    const result = playerComputeCubeRollTransform({
      anchor,
      accumulatedQuaternion: identity,
      halfSizeMeters: half,
      moveWorld: new Vector3(0, 0, 0),
      rollAngleRadians: HALF_PI,
    })
    expect(result.position.x).toBeCloseTo(anchor.x)
    expect(result.quaternion.w).toBeCloseTo(1)
  })
  it.each(rookMoves)(
    "advances exactly one voxel along $name after 90° roll",
    ({ move }) => {
      const anchor = restingCentre(0, 0)
      const end = playerComputeCubeRollTransform({
        anchor,
        accumulatedQuaternion: identity,
        halfSizeMeters: half,
        moveWorld: move,
        rollAngleRadians: HALF_PI,
      })

      expect(end.position.x).toBeCloseTo(anchor.x + move.x * step, 5)
      expect(end.position.y).toBeCloseTo(anchor.y, 5)
      expect(end.position.z).toBeCloseTo(anchor.z + move.z * step, 5)
    }
  )

  it("lifts the centre at intermediate angles and restores height at 90°", () => {
    const anchor = restingCentre(2, 2)
    const move = new Vector3(1, 0, 0)

    const mid = playerComputeCubeRollTransform({
      anchor,
      accumulatedQuaternion: identity,
      halfSizeMeters: half,
      moveWorld: move,
      rollAngleRadians: HALF_PI / 2,
    })
    const end = playerComputeCubeRollTransform({
      anchor,
      accumulatedQuaternion: identity,
      halfSizeMeters: half,
      moveWorld: move,
      rollAngleRadians: HALF_PI,
    })

    expect(mid.position.y).toBeGreaterThan(anchor.y + 0.05)
    expect(end.position.y).toBeCloseTo(anchor.y, 5)
  })

  it.each(rookMoves)(
    "keeps cube corners on or above the ground for $name",
    ({ move }) => {
      const anchor = restingCentre(1, 1)
      for (const angle of [0, HALF_PI / 4, HALF_PI / 2]) {
        const { position, quaternion } = playerComputeCubeRollTransform({
          anchor,
          accumulatedQuaternion: identity,
          halfSizeMeters: half,
          moveWorld: move,
          rollAngleRadians: angle,
        })
        const minY = playerComputeCubeCornerMinY(position, quaternion, half)
        expect(minY).toBeGreaterThanOrEqual(groundY - 1e-5)
      }
    }
  )

  it("composes orientation across consecutive rolls", () => {
    let accumulated = new Quaternion()
    let anchor = restingCentre(0, 0)

    const first = playerComputeCubeRollTransform({
      anchor,
      accumulatedQuaternion: accumulated,
      halfSizeMeters: half,
      moveWorld: new Vector3(1, 0, 0),
      rollAngleRadians: HALF_PI,
    })
    accumulated = first.quaternion.clone()
    anchor = {
      x: first.position.x,
      y: first.position.y,
      z: first.position.z,
    }

    const second = playerComputeCubeRollTransform({
      anchor,
      accumulatedQuaternion: accumulated,
      halfSizeMeters: half,
      moveWorld: new Vector3(0, 0, 1),
      rollAngleRadians: HALF_PI,
    })

    const target = restingCentre(1, 1)
    expect(second.position.x).toBeCloseTo(target.x, 5)
    expect(second.position.y).toBeCloseTo(target.y, 5)
    expect(second.position.z).toBeCloseTo(target.z, 5)
    expect(
      playerComputeCubeCornerMinY(second.position, second.quaternion, half)
    ).toBeGreaterThanOrEqual(groundY - 1e-5)
    expect(second.quaternion.angleTo(identity)).toBeGreaterThan(0.2)
  })

  it.each(["up", "down", "left", "right"] as const)(
    "isometric %s roll lands on the matching tile centre",
    (direction) => {
      const tile = { tileX: 3, tileZ: 4 }
      const delta = playerIsometricCardinalToTileDelta(direction)
      const worldDir = playerTileDeltaToWorldDirection(delta)
      const anchor = playerTileToWorldPosition(tile)
      const end = playerComputeCubeRollTransform({
        anchor,
        accumulatedQuaternion: identity,
        halfSizeMeters: half,
        moveWorld: new Vector3(worldDir.x, 0, worldDir.z),
        rollAngleRadians: HALF_PI,
      })
      const expectedTile = playerAddTileDelta(tile, delta)
      const landedTile = voxelWorldToTilePosition(end.position)
      expect(landedTile).toEqual(expectedTile)
      expect(end.position.y).toBeCloseTo(anchor.y, 5)
    }
  )

  it("is identity at zero roll angle", () => {
    const anchor = restingCentre(0, 0)
    const { position, quaternion } = playerComputeCubeRollTransform({
      anchor,
      accumulatedQuaternion: identity,
      halfSizeMeters: half,
      moveWorld: new Vector3(1, 0, 0),
      rollAngleRadians: 0,
    })

    expect(position.x).toBeCloseTo(anchor.x, 6)
    expect(position.y).toBeCloseTo(anchor.y, 6)
    expect(position.z).toBeCloseTo(anchor.z, 6)
    expect(quaternion.angleTo(identity)).toBeLessThan(1e-6)
  })
})
