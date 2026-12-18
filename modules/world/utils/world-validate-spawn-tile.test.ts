import { createWorldVoxelVolume } from "@modules/world/utils/world-create-voxel-volume"
import { worldCreateRollValidationContext } from "@modules/world/utils/world-create-roll-validation-context"
import { worldDerivePlayableTileBounds } from "@modules/world/utils/world-derive-playable-tile-bounds"
import { worldSeedFlatPlayfieldFloor } from "@modules/world/utils/world-seed-flat-playfield-floor"
import { worldValidateSpawnTile } from "@modules/world/utils/world-validate-spawn-tile"
import * as tileSupport from "@modules/world/utils/world-query-tile-support"
import { describe, expect, it, vi } from "vitest"

describe("worldValidateSpawnTile", () => {
  const bounds = worldDerivePlayableTileBounds()

  it("rejects tiles outside playable bounds", () => {
    const volume = createWorldVoxelVolume()
    worldSeedFlatPlayfieldFloor(volume)
    const context = worldCreateRollValidationContext(volume.createSnapshot())
    const outside = {
      tileX: bounds.minTileX - 1,
      tileZ: bounds.minTileZ,
    }

    expect(worldValidateSpawnTile(context, outside, bounds).reasons).toContain(
      "outside-playable-bounds"
    )
  })

  it("rejects missing support", () => {
    const volume = createWorldVoxelVolume()
    const context = worldCreateRollValidationContext(volume.createSnapshot())
    expect(
      worldValidateSpawnTile(context, { tileX: 0, tileZ: 0 }, bounds).reasons
    ).toContain("missing-support")
  })

  it("rejects body and headroom blocks on a seeded floor tile", () => {
    const volume = createWorldVoxelVolume()
    worldSeedFlatPlayfieldFloor(volume)
    volume.placeBlock({ cellX: 0, cellY: 0, cellZ: 0 }, "stone")
    volume.placeBlock({ cellX: 0, cellY: 1, cellZ: 0 }, "stone")
    const context = worldCreateRollValidationContext(volume.createSnapshot())
    const result = worldValidateSpawnTile(
      context,
      { tileX: 0, tileZ: 0 },
      bounds
    )

    expect(result.valid).toBe(false)
    expect(result.reasons).toContain("body-blocked")
    expect(result.reasons).toContain("headroom-blocked")
  })

  it("accepts valid spawn tiles on all four horizontal edges", () => {
    const volume = createWorldVoxelVolume()
    worldSeedFlatPlayfieldFloor(volume)
    const context = worldCreateRollValidationContext(volume.createSnapshot())
    const edgeTiles = [
      { tileX: bounds.minTileX, tileZ: bounds.minTileZ },
      { tileX: bounds.maxTileX, tileZ: bounds.minTileZ },
      { tileX: bounds.minTileX, tileZ: bounds.maxTileZ },
      { tileX: bounds.maxTileX, tileZ: bounds.maxTileZ },
    ]

    for (const tile of edgeTiles) {
      expect(worldValidateSpawnTile(context, tile, bounds).valid).toBe(true)
    }
  })

  it("rejects uneven resting height when support top disagrees with nominal tile height", () => {
    const volume = createWorldVoxelVolume()
    worldSeedFlatPlayfieldFloor(volume)
    const context = worldCreateRollValidationContext(volume.createSnapshot())
    vi.spyOn(tileSupport, "worldQueryTileSupportTopYMeters").mockReturnValue(1)

    const result = worldValidateSpawnTile(
      context,
      { tileX: 0, tileZ: 0 },
      bounds
    )

    expect(result.reasons).toContain("uneven-resting-height")
    vi.restoreAllMocks()
  })
})