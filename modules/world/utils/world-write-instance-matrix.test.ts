import { worldWriteInstanceMatrix } from "@modules/world/utils/world-write-instance-matrix"
import { describe, expect, it } from "vitest"

describe("worldWriteInstanceMatrix", () => {
  it("writes a column-major scale and translation matrix", () => {
    const target = new Float32Array(16)
    worldWriteInstanceMatrix(0.5, -0.5, 2.5, 1, target, 0)

    expect(Array.from(target)).toEqual([
      1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0.5, -0.5, 2.5, 1,
    ])
  })
})
