import {
  VOXEL_BLOCK_BY_ID,
  VOXEL_BLOCK_IDS,
  voxelGetBlockDefinition,
  voxelResolveBlockOpacity,
  voxelResolveBlockOpacityFromDefinition,
  voxelValidateBlockRegistry,
} from "@modules/voxel/voxel-block-registry"
import {
  VOXEL_MATERIAL_BY_ID,
  voxelValidateMaterialRegistry,
} from "@modules/voxel/voxel-material-registry"
import type { VoxelMaterialId } from "@modules/voxel/voxel-material-id.types"
import { describe, expect, it } from "vitest"

describe("voxel block and material registry", () => {
  it("validates registries without error", () => {
    expect(() => voxelValidateMaterialRegistry()).not.toThrow()
    expect(() => voxelValidateBlockRegistry()).not.toThrow()
  })

  it("rejects invalid material definitions", () => {
    const materialIds = Object.keys(VOXEL_MATERIAL_BY_ID) as VoxelMaterialId[]
    const materials = materialIds.map((id) => VOXEL_MATERIAL_BY_ID[id])
    expect(() =>
      voxelValidateMaterialRegistry([materials[0], materials[0]])
    ).toThrow(/Duplicate/)
    const badOpacity = materials.map((material) =>
      material.id === "voxel-grass"
        ? { ...material, defaultOpacity: 1.5 }
        : material
    )
    expect(() => voxelValidateMaterialRegistry(badOpacity)).toThrow(/opacity/)
    const roleNoColor = materials.map((material) =>
      material.id === "voxel-ground-fill"
        ? { ...material, surfaceColor: null }
        : material
    )
    expect(() => voxelValidateMaterialRegistry(roleNoColor)).toThrow(
      /requires surfaceColor/
    )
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

  it("prefers explicit visual opacity on the block definition", () => {
    const grass = VOXEL_BLOCK_BY_ID.grass
    expect(
      voxelResolveBlockOpacityFromDefinition({
        ...grass,
        visual: { ...grass.visual, opacity: 0.42 },
      })
    ).toBe(0.42)
  })

  it("rejects invalid block definitions", () => {
    const blocks = VOXEL_BLOCK_IDS.map((id) => VOXEL_BLOCK_BY_ID[id])
    expect(() => voxelValidateBlockRegistry([blocks[0], blocks[0]])).toThrow(
      /Duplicate/
    )
    const badFriction = blocks.map((block) =>
      block.id === "grass"
        ? {
            ...block,
            physical: { ...block.physical, friction: null },
          }
        : block
    )
    expect(() => voxelValidateBlockRegistry(badFriction)).toThrow(/friction/)
    const airSolid = blocks.map((block) =>
      block.id === "air"
        ? { ...block, physical: { ...block.physical, solid: true } }
        : block
    )
    expect(() => voxelValidateBlockRegistry(airSolid)).toThrow(/Air must not/)
    const badFlammability = blocks.map((block) =>
      block.id === "grass"
        ? { ...block, behaviour: { ...block.behaviour, flammability: 2 } }
        : block
    )
    expect(() => voxelValidateBlockRegistry(badFlammability)).toThrow(
      /flammability/
    )
    const strayFriction = blocks.map((block) =>
      block.id === "water"
        ? { ...block, physical: { ...block.physical, friction: 0.1 } }
        : block
    )
    expect(() => voxelValidateBlockRegistry(strayFriction)).toThrow(/friction must be null/)
    const unknownMaterial = blocks.map((block) =>
      block.id === "grass"
        ? {
            ...block,
            visual: {
              ...block.visual,
              materialId: "voxel-not-registered" as typeof block.visual.materialId,
            },
          }
        : block
    )
    expect(() => voxelValidateBlockRegistry(unknownMaterial)).toThrow(
      /Unknown voxel material/
    )
  })

  it("flammability stays within unit interval", () => {
    for (const id of VOXEL_BLOCK_IDS) {
      const { flammability } = VOXEL_BLOCK_BY_ID[id].behaviour
      expect(flammability).toBeGreaterThanOrEqual(0)
      expect(flammability).toBeLessThanOrEqual(1)
    }
  })
})
