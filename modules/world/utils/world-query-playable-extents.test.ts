import { worldQueryOrientedCubeInsidePlayableExtents } from "@modules/world/utils/world-query-playable-extents"
import { Quaternion, Vector3 } from "@workspace/three"
import { describe, expect, it } from "vitest"

describe("worldQueryOrientedCubeInsidePlayableExtents", () => {
  it("rejects a cube that extends past the layout width", () => {
    expect(
      worldQueryOrientedCubeInsidePlayableExtents({
        position: new Vector3(10.5, 0.5, 0),
        quaternion: new Quaternion(),
        halfSizeMeters: 0.5,
      })
    ).toBe(false)
  })

  it("accepts a cube resting at the inner edge of the playfield", () => {
    expect(
      worldQueryOrientedCubeInsidePlayableExtents({
        position: new Vector3(9.5, 0.5, 0),
        quaternion: new Quaternion(),
        halfSizeMeters: 0.5,
      })
    ).toBe(true)
  })
})