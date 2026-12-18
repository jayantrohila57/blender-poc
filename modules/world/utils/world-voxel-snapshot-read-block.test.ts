import {
  worldBuildSnapshotBlockLookup,
  worldSnapshotReadBlockId,
} from "@modules/world/utils/world-voxel-snapshot-read-block"
import { describe, expect, it } from "vitest"

describe("worldSnapshotReadBlockId", () => {
  it("returns air for cells absent from the snapshot map", () => {
    const lookup = worldBuildSnapshotBlockLookup({
      revision: 1,
      occupiedCells: [
        { cell: { cellX: 0, cellY: -1, cellZ: 0 }, blockId: "grass" },
      ],
    })
    expect(worldSnapshotReadBlockId(lookup, { cellX: 1, cellY: 0, cellZ: 0 })).toBe(
      "air"
    )
    expect(worldSnapshotReadBlockId(lookup, { cellX: 0, cellY: -1, cellZ: 0 })).toBe(
      "grass"
    )
  })
})