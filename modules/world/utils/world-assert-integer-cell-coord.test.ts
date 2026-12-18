import { worldAssertIntegerCellCoord } from "@modules/world/utils/world-assert-integer-cell-coord"
import { describe, expect, it } from "vitest"

describe("worldAssertIntegerCellCoord", () => {
  it("accepts integer coordinates", () => {
    expect(() =>
      worldAssertIntegerCellCoord({ cellX: -1, cellY: 0, cellZ: 2 })
    ).not.toThrow()
  })

  it.each([
    ["cellX", { cellX: 1.2, cellY: 0, cellZ: 0 }],
    ["cellY", { cellX: 0, cellY: 0.1, cellZ: 0 }],
    ["cellZ", { cellX: 0, cellY: 0, cellZ: -0.5 }],
  ] as const)("rejects non-integer %s", (_axis, cell) => {
    expect(() => worldAssertIntegerCellCoord(cell)).toThrow(/must be an integer/)
  })
})