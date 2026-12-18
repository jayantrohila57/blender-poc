/**
 * Semantic material roles for voxel surfaces (colors come from theme → scene sync).
 * Scene/components map roles to CSS variables / Three materials.
 */
export const VOXEL_MATERIAL_ROLE = {
  groundFill: "ground-fill",
  groundGrid: "ground-grid",
  playerCube: "player-cube",
} as const

export type VoxelMaterialRole =
  (typeof VOXEL_MATERIAL_ROLE)[keyof typeof VOXEL_MATERIAL_ROLE]