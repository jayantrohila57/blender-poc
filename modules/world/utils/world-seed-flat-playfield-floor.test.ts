import { createWorldVoxelVolume } from "@modules/world/utils/world-create-voxel-volume"
import { worldSeedFlatPlayfieldFloor } from "@modules/world/utils/world-seed-flat-playfield-floor"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import { describe, expect, it } from "vitest"

describe("worldSeedFlatPlayfieldFloor", () => {
  it("places 400 floor cells at cellY = -1 across playable bounds", () => {
    const volume = createWorldVoxelVolume()
    const result = worldSeedFlatPlayfieldFloor(volume)

    expect(result.cellY).toBe(WORLD_FLOOR_CELL_Y)
    expect(result.cellsPlaced).toBe(400)

    let occupied = 0
    volume.forEachOccupiedCell((cell, blockId) => {
      occupied += 1
      expect(cell.cellY).toBe(WORLD_FLOOR_CELL_Y)
      expect(blockId).toBe("grass")
    })
    expect(occupied).toBe(400)

    expect(volume.getBlockId({ cellX: -10, cellY: -1, cellZ: -10 })).toBe(
      "grass"
    )
    expect(volume.getBlockId({ cellX: 9, cellY: -1, cellZ: 9 })).toBe("grass")
    expect(volume.getBlockId({ cellX: 0, cellY: 0, cellZ: 0 })).toBe("air")
  })
})