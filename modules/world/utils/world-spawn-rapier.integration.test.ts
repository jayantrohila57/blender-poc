import { worldBuildVoxelColliderDescriptors } from "@modules/world/utils/world-build-voxel-collider-descriptors"
import { worldCreateIsolatedGameSession } from "@modules/world/utils/world-game-session"
import { worldResolveSessionSpawn } from "@modules/world/utils/world-resolve-session-spawn"
import { worldValidateSpawnTile } from "@modules/world/utils/world-validate-spawn-tile"
import { worldCreateRollValidationContext } from "@modules/world/utils/world-create-roll-validation-context"
import { WORLD_DEFAULT_SPAWN_TILE } from "@modules/world/world.constants"
import { describe, expect, it } from "vitest"

describe("spawn resolution with voxel colliders", () => {
  it("keeps resolved spawn valid against collider layout for the seeded floor", () => {
    const session = worldCreateIsolatedGameSession()
    const spawn = session.getSpawnState()
    const colliders = worldBuildVoxelColliderDescriptors(session.createSnapshot())

    expect(spawn.resolvedTile).toEqual(WORLD_DEFAULT_SPAWN_TILE)
    expect(colliders.colliderCount).toBeGreaterThanOrEqual(400)

    if (!spawn.resolvedTile) {
      throw new Error("Expected resolved spawn tile")
    }

    const validation = worldValidateSpawnTile(
      worldCreateRollValidationContext(session.createSnapshot()),
      spawn.resolvedTile,
      spawn.playableTileBounds
    )
    expect(validation.valid).toBe(true)
    expect(worldResolveSessionSpawn(session.volume).resolvedTile).toEqual(
      WORLD_DEFAULT_SPAWN_TILE
    )
  })
})