import { VOXEL_MATERIAL_ROLE } from "@modules/voxel"
import {
  voxelResolveMaterialSurfaceColor,
  voxelResolveSurfaceColorForRole,
} from "@modules/voxel/utils/voxel-resolve-material-surface-color"
import { describe, expect, it } from "vitest"

describe("voxel material surface colors", () => {
  it("resolves registry surface colors for roles", () => {
    expect(
      voxelResolveSurfaceColorForRole(VOXEL_MATERIAL_ROLE.playerCube)
    ).toBe("#ffffff")
    expect(
      voxelResolveSurfaceColorForRole(VOXEL_MATERIAL_ROLE.groundFill)
    ).toBe("#27272a")
  })

  it("returns null for air", () => {
    expect(voxelResolveMaterialSurfaceColor("voxel-air")).toBeNull()
  })
})
