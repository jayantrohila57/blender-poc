import type {
  TerrainProfile,
  TerrainProfileId,
} from "@modules/terrain/terrain-profile.types"

const base = (
  id: TerrainProfileId,
  label: string,
  overrides: Partial<Omit<TerrainProfile, "id" | "label">> = {}
): TerrainProfile => ({
  id,
  label,
  seed: 42,
  widthTiles: 48,
  depthTiles: 48,
  baseHeightCells: 1,
  amplitudeCells: 4,
  frequency: 0.08,
  waterLevelCells: null,
  vegetationDensity: 0.35,
  ...overrides,
})

export const TERRAIN_PROFILES: Record<TerrainProfileId, TerrainProfile> = {
  flat: base("flat", "Flat", { amplitudeCells: 0 }),
  hills: base("hills", "Hills", { amplitudeCells: 3, frequency: 0.06 }),
  mountains: base("mountains", "Mountains", {
    amplitudeCells: 8,
    frequency: 0.04,
    baseHeightCells: 2,
  }),
  valleys: base("valleys", "Valleys", {
    amplitudeCells: 5,
    frequency: 0.07,
    waterLevelCells: 1,
  }),
  cliffs: base("cliffs", "Cliffs", {
    amplitudeCells: 6,
    frequency: 0.05,
    seed: 7,
  }),
  plateau: base("plateau", "Plateau", {
    amplitudeCells: 2,
    baseHeightCells: 4,
    frequency: 0.03,
  }),
  cave: base("cave", "Cave pocket", {
    amplitudeCells: 3,
    seed: 99,
    vegetationDensity: 0,
  }),
  island: base("island", "Island", {
    widthTiles: 40,
    depthTiles: 40,
    waterLevelCells: 0,
    amplitudeCells: 5,
    seed: 12,
  }),
  river: base("river", "River", {
    waterLevelCells: 0,
    amplitudeCells: 3,
    seed: 21,
  }),
  lake: base("lake", "Lake", {
    waterLevelCells: 1,
    amplitudeCells: 2,
    seed: 33,
  }),
  forest: base("forest", "Forest", {
    vegetationDensity: 0.85,
    amplitudeCells: 3,
  }),
  mixed: base("mixed", "Mixed biomes", {
    amplitudeCells: 7,
    frequency: 0.045,
    waterLevelCells: 0,
    vegetationDensity: 0.5,
    seed: 55,
  }),
}

export const TERRAIN_PROFILE_IDS = Object.keys(
  TERRAIN_PROFILES
) as TerrainProfileId[]
