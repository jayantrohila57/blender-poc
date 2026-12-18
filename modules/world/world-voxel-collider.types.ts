import type { VoxelBlockId, VoxelCellCoord } from "@modules/voxel"

export type WorldVoxelColliderDescriptor = {
  cell: VoxelCellCoord
  blockId: VoxelBlockId
  halfExtents: [number, number, number]
  position: [number, number, number]
  friction: number
  restitution: number
}

export type WorldVoxelColliderBuildResult = {
  colliders: WorldVoxelColliderDescriptor[]
  colliderCount: number
  hasVoxelFloor: boolean
}
