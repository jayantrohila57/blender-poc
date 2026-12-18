import {
  worldComputeOrientedCubeWorldAabb,
  worldQueryCellCornerInsideOrientedCube,
  worldQueryCubeCornerInsideCellAabb,
  worldQueryOrientedCubeIntersectsUnitCell,
} from "@modules/world/utils/world-query-oriented-cube-math"
import { Quaternion, Vector3 } from "@workspace/three"
import { describe, expect, it } from "vitest"

describe("worldComputeOrientedCubeWorldAabb", () => {
  it("detects when a cube corner enters a neighbouring cell", () => {
    const pose = {
      position: new Vector3(0.65, 0.5, 0.5),
      quaternion: new Quaternion(),
      halfSizeMeters: 0.5,
    }
    expect(
      worldQueryOrientedCubeIntersectsUnitCell(
        { cellX: 1, cellY: 0, cellZ: 0 },
        pose
      )
    ).toBe(true)
  })

  it("detects when only a far cell corner lies inside the cube volume", () => {
    const pose = {
      position: new Vector3(1.55, 0.5, 0.5),
      quaternion: new Quaternion(),
      halfSizeMeters: 0.48,
    }
    expect(
      worldQueryOrientedCubeIntersectsUnitCell(
        { cellX: 2, cellY: 0, cellZ: 0 },
        pose
      )
    ).toBe(true)
  })

  it("returns false when a cube and cell are separated", () => {
    const pose = {
      position: new Vector3(0.5, 0.5, 0.5),
      quaternion: new Quaternion(),
      halfSizeMeters: 0.5,
    }
    expect(
      worldQueryOrientedCubeIntersectsUnitCell(
        { cellX: 5, cellY: 0, cellZ: 0 },
        pose
      )
    ).toBe(false)
    expect(worldQueryCubeCornerInsideCellAabb(pose, 5, 0, 0, 6, 1, 1)).toBe(
      false
    )
    expect(worldQueryCellCornerInsideOrientedCube(pose, 5, 0, 0, 6, 1, 1)).toBe(
      false
    )
  })

  it("reports corner containment for SAT-backed unit-cell checks", () => {
    const pose = {
      position: new Vector3(0.5, 0.5, 0.5),
      quaternion: new Quaternion(),
      halfSizeMeters: 0.5,
    }
    expect(worldQueryCubeCornerInsideCellAabb(pose, 0, 0, 0, 1, 1, 1)).toBe(
      true
    )
  })

  it("checks cell corners directly for edge grazing contact", () => {
    const pose = {
      position: new Vector3(1.51, 0.5, 0.5),
      quaternion: new Quaternion(),
      halfSizeMeters: 0.5,
    }
    expect(worldQueryCellCornerInsideOrientedCube(pose, 2, 0, 0, 3, 1, 1)).toBe(
      true
    )
  })

  it("matches the axis-aligned bounds of a unit cube at the origin", () => {
    const bounds = worldComputeOrientedCubeWorldAabb({
      position: new Vector3(0.5, 0.5, 0.5),
      quaternion: new Quaternion(),
      halfSizeMeters: 0.5,
    })
    expect(bounds.minX).toBeCloseTo(0, 5)
    expect(bounds.maxY).toBeCloseTo(1, 5)
  })
})
