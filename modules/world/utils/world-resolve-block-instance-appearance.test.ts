import { worldResolveBlockInstanceAppearance } from "@modules/world/utils/world-resolve-block-instance-appearance"
import { describe, expect, it } from "vitest"

describe("worldResolveBlockInstanceAppearance", () => {
  it("resolves grass with registry color and opacity", () => {
    const appearance = worldResolveBlockInstanceAppearance("grass")
    expect(appearance.materialId).toBe("voxel-grass")
    expect(appearance.color).toBe("#6d7f5a")
    expect(appearance.opacity).toBe(1)
    expect(appearance.batchKey).toBe("voxel-grass:1")
  })

  it("groups translucent blocks separately", () => {
    const glass = worldResolveBlockInstanceAppearance("glass")
    expect(glass.batchKey).toBe("voxel-glass:0.35")
    expect(glass.opacity).toBe(0.35)
  })

  it("rejects blocks whose material has no surface color", () => {
    expect(() => worldResolveBlockInstanceAppearance("air")).toThrow(
      /no surface color/
    )
  })
})
