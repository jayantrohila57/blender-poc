import {
  VOXEL_BLOCK_BY_ID,
  VOXEL_BLOCK_IDS,
  voxelGetBlockDefinition,
  voxelResolveBlockOpacity,
  voxelValidateBlockRegistry,
} from "@modules/voxel/voxel-block-registry"
import { voxelValidateMaterialRegistry } from "@modules/voxel/voxel-material-registry"
import { describe, expect, it } from "vitest"

describe("voxel block and material registry", () => {
  it("validates registries without error", () => {
    expect(() => voxelValidateMaterialRegistry()).not.toThrow()
    expect(() => voxelValidateBlockRegistry()).not.toThrow()
  })

  it("defines all requested block types with stable ids", () => {
    const expected = [
      "air",
      "grass",
      "dirt",
      "stone",
      "wood",
      "leaves",
      "water",
      "glass",
    ]
    expect(VOXEL_BLOCK_IDS.sort()).toEqual([...expected].sort())
    for (const id of expected) {
      expect(voxelGetBlockDefinition(id).id).toBe(id)
    }
  })

  it("air is non-solid and non-colliding", () => {
    const air = VOXEL_BLOCK_BY_ID.air
    expect(air.physical.solid).toBe(false)
    expect(air.physical.collision).toBe(false)
    expect(voxelResolveBlockOpacity("air")).toBe(0)
  })

  it("glass and water use material default opacity", () => {
    expect(voxelResolveBlockOpacity("glass")).toBeCloseTo(0.35)
    expect(voxelResolveBlockOpacity("water")).toBeCloseTo(0.55)
  })

  it("flammability stays within unit interval", () => {
    for (const id of VOXEL_BLOCK_IDS) {
      const { flammability } = VOXEL_BLOCK_BY_ID[id].behaviour
      expect(flammability).toBeGreaterThanOrEqual(0)
      expect(flammability).toBeLessThanOrEqual(1)
    }
  })
})
