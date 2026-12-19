export { voxelCellNeighbor } from "@modules/voxel/utils/voxel-cell-neighbor"
export {
  voxelCellBottomSurfaceYMeters,
  voxelCellTopSurfaceYMeters,
  voxelCellToWorldPosition,
  voxelWorldToCellCoord,
} from "@modules/voxel/utils/voxel-cell-world-coordinates"
export {
  VOXEL_CHUNK_SIZE,
  voxelChunkCoord,
  voxelChunkKey,
} from "@modules/voxel/utils/voxel-chunk"
export { voxelFormatTileDelta } from "@modules/voxel/utils/voxel-format-tile-delta"
export {
  voxelResolveMaterialSurfaceColor,
  voxelResolveSurfaceColorForRole,
} from "@modules/voxel/utils/voxel-resolve-material-surface-color"
export {
  voxelAddTileDelta,
  voxelLerpWorldBetweenTiles,
  voxelLerpWorldPosition,
  voxelTileToWorldPosition,
  voxelWorldToTilePosition,
} from "@modules/voxel/utils/voxel-tile-world-coordinates"
export type {
  VoxelTileCoord,
  VoxelTileDelta,
  VoxelWorldPosition,
} from "@modules/voxel/voxel.types"
export type { VoxelAxis, VoxelAxisSign } from "@modules/voxel/voxel-axis.types"
export { VOXEL_BLOCK } from "@modules/voxel/voxel-block.constants"
export type {
  VoxelBlockBehaviourProperties,
  VoxelBlockDefinition,
  VoxelBlockGameplayProperties,
  VoxelBlockPhysicalProperties,
  VoxelBlockVisualProperties,
} from "@modules/voxel/voxel-block.types"
export type { VoxelBlockId } from "@modules/voxel/voxel-block-id.types"
export {
  VOXEL_BLOCK_BY_ID,
  VOXEL_BLOCK_IDS,
  voxelGetBlockDefinition,
  voxelResolveBlockOpacity,
  voxelValidateBlockRegistry,
} from "@modules/voxel/voxel-block-registry"
export type {
  VoxelCellCoord,
  VoxelCellDelta,
} from "@modules/voxel/voxel-cell.types"
export { VOXEL_CUBE_BODY } from "@modules/voxel/voxel-cube.constants"
export {
  VOXEL_FACE_NEGATIVE_X,
  VOXEL_FACE_NEGATIVE_Z,
  VOXEL_FACE_POSITIVE_X,
  VOXEL_FACE_POSITIVE_Z,
  VOXEL_HORIZONTAL_FACE_DELTAS,
} from "@modules/voxel/voxel-face.constants"
export type {
  VoxelFaceDefinition,
  VoxelFaceId,
} from "@modules/voxel/voxel-face.types"
export {
  VOXEL_FACE_BY_ID,
  VOXEL_FACE_IDS,
  voxelGetFaceDefinition,
  voxelGetOppositeFaceId,
  voxelValidateFaceRegistry,
} from "@modules/voxel/voxel-face-registry"
export {
  VOXEL_MATERIAL_ROLE,
  type VoxelMaterialRole,
} from "@modules/voxel/voxel-material.constants"
export type { VoxelMaterialDefinition } from "@modules/voxel/voxel-material.types"
export type { VoxelMaterialId } from "@modules/voxel/voxel-material-id.types"
export {
  VOXEL_MATERIAL_BY_ID,
  voxelGetMaterialDefinition,
  voxelValidateMaterialRegistry,
} from "@modules/voxel/voxel-material-registry"
export { VOXEL_BOUNDARY_PHYSICS } from "@modules/voxel/voxel-physics.constants"
export { VOXEL_UNIT } from "@modules/voxel/voxel-unit.constants"
