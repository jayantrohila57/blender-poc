import type { VoxelMaterialId } from "@modules/voxel"

export type WorldVoxelInstanceBatch = {
  batchKey: string
  materialId: VoxelMaterialId
  color: string
  opacity: number
  instanceCount: number
  /** Column-major `instanceCount` matrices (16 floats each). */
  instanceMatrices: Float32Array
}

export type WorldVoxelInstanceBuildResult = {
  batches: WorldVoxelInstanceBatch[]
  instanceCount: number
  drawCallCount: number
}
