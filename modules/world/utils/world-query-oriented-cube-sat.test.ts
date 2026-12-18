import type { WorldOrientedCubePose } from "@modules/world/utils/world-query-oriented-cube-math"
import {
  worldSatOrientedCubeAabbOverlapDepth,
  worldSatOrientedCubeIntersectsAabb,
} from "@modules/world/utils/world-query-oriented-cube-sat"
import { Quaternion, Vector3 } from "@workspace/three"
import { describe, expect, it } from "vitest"

function axisAlignedPose(
  x: number,
  y: number,
  z: number,
  half = 0.5
): WorldOrientedCubePose {
  return {
    position: new Vector3(x, y, z),
    quaternion: new Quaternion(),
    halfSizeMeters: half,
  }
}

describe("worldSatOrientedCubeIntersectsAabb", () => {
  it("detects separated boxes", () => {
    const pose = axisAlignedPose(0.5, 0.5, 0.5)
    expect(
      worldSatOrientedCubeIntersectsAabb(pose, 3, 0, 0, 4, 1, 1)
    ).toBe(false)
    expect(
      worldSatOrientedCubeAabbOverlapDepth(pose, 3, 0, 0, 4, 1, 1)
    ).toBeNull()
  })

  it("detects edge–edge grazing contact between neighbouring unit cells", () => {
    const pose = axisAlignedPose(1.02, 0.5, 0.5, 0.48)
    expect(
      worldSatOrientedCubeIntersectsAabb(pose, 1, 0, 0, 2, 1, 1)
    ).toBe(true)
  })

  it("detects overlap when a rotated cube crosses a cell face diagonal", () => {
    const pose = axisAlignedPose(1.5, 0.5, 0.5)
    pose.quaternion.setFromAxisAngle(new Vector3(0, 1, 0), Math.PI / 4)
    expect(
      worldSatOrientedCubeIntersectsAabb(pose, 1, 0, 1, 2, 1, 2)
    ).toBe(true)
  })

  it("respects a positive separation epsilon", () => {
    const pose = axisAlignedPose(2.06, 0.5, 0.5)
    expect(
      worldSatOrientedCubeIntersectsAabb(pose, 0, 0, 0, 1, 1, 1, 0.08)
    ).toBe(false)
  })
})