import * as Voxel from "@modules/voxel"
import { VOXEL_BOUNDARY_PHYSICS } from "@modules/voxel"
import { worldBuildVoxelColliderDescriptors } from "@modules/world/utils/world-build-voxel-collider-descriptors"
import { worldCreateIsolatedGameSession } from "@modules/world/utils/world-game-session"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import { describe, expect, it, vi } from "vitest"

describe("worldBuildVoxelColliderDescriptors", () => {
  it("builds 400 colliders for the seeded grass floor", () => {
    const session = worldCreateIsolatedGameSession()
    const result = worldBuildVoxelColliderDescriptors(session.createSnapshot())

    expect(result.colliderCount).toBe(400)
    expect(result.hasVoxelFloor).toBe(true)
    expect(result.colliders[0]?.position[1]).toBe(-0.5)
    expect(result.colliders[0]?.halfExtents).toEqual([0.5, 0.5, 0.5])
  })

  it("skips air entries in occupied cells", () => {
    const result = worldBuildVoxelColliderDescriptors({
      revision: 1,
      occupiedCells: [
        { cell: { cellX: 0, cellY: -1, cellZ: 0 }, blockId: "air" },
        { cell: { cellX: 1, cellY: -1, cellZ: 0 }, blockId: "grass" },
      ],
    })
    expect(result.colliderCount).toBe(1)
    expect(result.colliders[0]?.blockId).toBe("grass")
  })

  it("omits air and non-colliding blocks", () => {
    const session = worldCreateIsolatedGameSession({ seedFloor: false })
    const volume = session.volume
    volume.placeBlock({ cellX: 0, cellY: 0, cellZ: 0 }, "water")
    volume.placeBlock({ cellX: 1, cellY: -1, cellZ: 0 }, "stone")

    const result = worldBuildVoxelColliderDescriptors(volume.createSnapshot())
    expect(result.colliderCount).toBe(1)
    expect(result.colliders[0]?.blockId).toBe("stone")
  })

  it("falls back to boundary friction when the block omits friction", () => {
    const session = worldCreateIsolatedGameSession({ seedFloor: false })
    session.volume.placeBlock({ cellX: 0, cellY: -1, cellZ: 0 }, "grass")
    const grass = Voxel.voxelGetBlockDefinition("grass")
    vi.spyOn(Voxel, "voxelGetBlockDefinition").mockReturnValue({
      ...grass,
      physical: { ...grass.physical, friction: null },
    })

    const descriptor = worldBuildVoxelColliderDescriptors(
      session.createSnapshot()
    ).colliders[0]
    expect(descriptor?.friction).toBe(VOXEL_BOUNDARY_PHYSICS.friction)
    vi.restoreAllMocks()
  })

  it("uses registry friction for stone", () => {
    const session = worldCreateIsolatedGameSession({ seedFloor: false })
    session.volume.placeBlock(
      { cellX: 0, cellY: WORLD_FLOOR_CELL_Y, cellZ: 0 },
      "stone"
    )
    const descriptor = worldBuildVoxelColliderDescriptors(
      session.createSnapshot()
    ).colliders[0]
    expect(descriptor?.friction).toBe(0.95)
  })

  it("tracks removal and replacement through snapshots", () => {
    const session = worldCreateIsolatedGameSession({ seedFloor: false })
    const volume = session.volume
    volume.placeBlock({ cellX: 0, cellY: -1, cellZ: 0 }, "grass")
    expect(
      worldBuildVoxelColliderDescriptors(volume.createSnapshot()).colliderCount
    ).toBe(1)

    volume.replaceBlock({ cellX: 0, cellY: -1, cellZ: 0 }, "water")
    expect(
      worldBuildVoxelColliderDescriptors(volume.createSnapshot()).colliderCount
    ).toBe(0)

    volume.replaceBlock({ cellX: 0, cellY: -1, cellZ: 0 }, "dirt")
    expect(
      worldBuildVoxelColliderDescriptors(volume.createSnapshot()).colliderCount
    ).toBe(1)

    volume.removeBlock({ cellX: 0, cellY: -1, cellZ: 0 })
    expect(
      worldBuildVoxelColliderDescriptors(volume.createSnapshot()).colliderCount
    ).toBe(0)
  })
})
