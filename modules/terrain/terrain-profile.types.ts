export type TerrainProfileId =
  | "flat"
  | "hills"
  | "mountains"
  | "valleys"
  | "cliffs"
  | "plateau"
  | "cave"
  | "island"
  | "river"
  | "lake"
  | "forest"
  | "mixed"

export type TerrainProfile = Readonly<{
  id: TerrainProfileId
  label: string
  seed: number
  widthTiles: number
  depthTiles: number
  baseHeightCells: number
  amplitudeCells: number
  frequency: number
  waterLevelCells: number | null
  vegetationDensity: number
}>
