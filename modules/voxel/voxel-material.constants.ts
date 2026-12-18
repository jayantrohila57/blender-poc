/**
 * Semantic material roles for voxel surfaces.
 * Mesh colours are on registry `surfaceColor`; environment tokens are separate (`modules/environment`).
 */
export const VOXEL_MATERIAL_ROLE = {
  groundFill: "ground-fill",
  playerCube: "player-cube",
} as const

export type VoxelMaterialRole =
  (typeof VOXEL_MATERIAL_ROLE)[keyof typeof VOXEL_MATERIAL_ROLE]
