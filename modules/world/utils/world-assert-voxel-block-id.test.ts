import { worldAssertVoxelBlockId } from "@modules/world/utils/world-assert-voxel-block-id"
import { describe, expect, it } from "vitest"

describe("worldAssertVoxelBlockId", () => {
  it("accepts registry ids", () => {
    expect(() => worldAssertVoxelBlockId("stone")).not.toThrow()
  })

  it("rejects unknown ids", () => {
    expect(() => worldAssertVoxelBlockId("not-a-block")).toThrow(
      /Unknown voxel block id/
    )
  })
})