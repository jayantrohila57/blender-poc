import { VOXEL_CUBE_BODY } from "@modules/voxel"
import { worldCreateRollValidationContext } from "@modules/world/utils/world-create-roll-validation-context"
import { worldDeriveRestingWorldPositionForTile } from "@modules/world/utils/world-derive-resting-world-position-for-tile"
import { worldSeedFlatPlayfieldFloor } from "@modules/world/utils/world-seed-flat-playfield-floor"
import { createWorldVoxelVolume } from "@modules/world/utils/world-create-voxel-volume"
import { WORLD_DEFAULT_SPAWN_TILE } from "@modules/world/world.constants"
import { describe, expect, it } from "vitest"

describe("worldDeriveRestingWorldPositionForTile", () => {
  it("returns supported rest Y from floor support", () => {
    const volume = createWorldVoxelVolume()
    worldSeedFlatPlayfieldFloor(volume)
    const context = worldCreateRollValidationContext(volume.createSnapshot())
    const derived = worldDeriveRestingWorldPositionForTile(
      context,
      WORLD_DEFAULT_SPAWN_TILE
    )

    expect(derived.kind).toBe("supported")
    if (derived.kind === "supported") {
      expect(derived.supportTopYMeters).toBe(0)
      expect(derived.position.y).toBe(
        VOXEL_CUBE_BODY.cubeHalfExtentMeters
      )
    }
  })

  it("returns unsupported when floor is missing", () => {
    const volume = createWorldVoxelVolume()
    const context = worldCreateRollValidationContext(volume.createSnapshot())
    const derived = worldDeriveRestingWorldPositionForTile(
      context,
      WORLD_DEFAULT_SPAWN_TILE
    )

    expect(derived.kind).toBe("unsupported")
    if (derived.kind === "unsupported") {
      expect(derived.supportTopYMeters).toBeNull()
    }
  })
})