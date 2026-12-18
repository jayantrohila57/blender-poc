import { VOXEL_MATERIAL_ROLE } from "@modules/voxel"
import * as materialRegistry from "@modules/voxel/voxel-material-registry"
import {
  voxelResolveMaterialSurfaceColor,
  voxelResolveSurfaceColorForRole,
} from "@modules/voxel/utils/voxel-resolve-material-surface-color"
import { describe, expect, it, vi } from "vitest"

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

  it("throws when a role material lacks surfaceColor", () => {
    vi.spyOn(materialRegistry, "voxelGetMaterialDefinition").mockReturnValue({
      id: "voxel-player-cube",
      sceneMaterialRole: VOXEL_MATERIAL_ROLE.playerCube,
      surfaceColor: null,
      defaultOpacity: 1,
    })
    expect(() =>
      voxelResolveSurfaceColorForRole(VOXEL_MATERIAL_ROLE.playerCube)
    ).toThrow(/surface color/)
    vi.restoreAllMocks()
  })
})
