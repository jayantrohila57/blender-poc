import { createWorldVoxelVolume } from "@modules/world/utils/world-create-voxel-volume"
import { worldSeedFlatPlayfieldFloor } from "@modules/world/utils/world-seed-flat-playfield-floor"
import { worldValidatePlayerSpawnClearance } from "@modules/world/utils/world-validate-spawn-clearance"
import { describe, expect, it } from "vitest"

describe("worldValidatePlayerSpawnClearance", () => {
  it("accepts default spawn on a seeded flat floor", () => {
    const volume = createWorldVoxelVolume()
    worldSeedFlatPlayfieldFloor(volume)
    expect(() => worldValidatePlayerSpawnClearance(volume)).not.toThrow()
  })

  it("rejects missing floor under spawn", () => {
    const volume = createWorldVoxelVolume()
    expect(() => worldValidatePlayerSpawnClearance(volume)).toThrow(
      /no floor voxel/
    )
  })

  it("rejects solid body cell at spawn", () => {
    const volume = createWorldVoxelVolume()
    worldSeedFlatPlayfieldFloor(volume)
    volume.placeBlock({ cellX: 0, cellY: 0, cellZ: 0 }, "stone")
    expect(() => worldValidatePlayerSpawnClearance(volume)).toThrow(
      /body cell must be air/
    )
  })
})