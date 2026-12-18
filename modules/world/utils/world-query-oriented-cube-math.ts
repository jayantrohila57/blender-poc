import type { VoxelCellCoord } from "@modules/voxel"
import {
  VOXEL_UNIT,
  voxelCellBottomSurfaceYMeters,
  voxelCellTopSurfaceYMeters,
} from "@modules/voxel"
import {
  worldSatOrientedCubeAabbOverlapDepth,
  worldSatOrientedCubeIntersectsAabb,
} from "@modules/world/utils/world-query-oriented-cube-sat"
import type { Quaternion, Vector3 } from "@workspace/three"

export type WorldOrientedCubePose = {
  position: Vector3
  quaternion: Quaternion
  halfSizeMeters: number
}

export function worldTransformLocalCubePointToWorld(
  localX: number,
  localY: number,
  localZ: number,
  pose: WorldOrientedCubePose,
  target: { x: number; y: number; z: number }
): void {
  const q = pose.quaternion
  target.x =
    pose.position.x +
    (1 - 2 * (q.y * q.y + q.z * q.z)) * localX +
    2 * (q.x * q.y - q.w * q.z) * localY +
    2 * (q.x * q.z + q.w * q.y) * localZ
  target.y =
    pose.position.y +
    2 * (q.x * q.y + q.w * q.z) * localX +
    (1 - 2 * (q.x * q.x + q.z * q.z)) * localY +
    2 * (q.y * q.z - q.w * q.x) * localZ
  target.z =
    pose.position.z +
    2 * (q.x * q.z - q.w * q.y) * localX +
    2 * (q.y * q.z + q.w * q.x) * localY +
    (1 - 2 * (q.x * q.x + q.y * q.y)) * localZ
}

export function worldComputeOrientedCubeWorldAabb(
  pose: WorldOrientedCubePose
): {
  minX: number
  minY: number
  minZ: number
  maxX: number
  maxY: number
  maxZ: number
} {
  const scratch = { x: 0, y: 0, z: 0 }
  let minX = Number.POSITIVE_INFINITY
  let minY = Number.POSITIVE_INFINITY
  let minZ = Number.POSITIVE_INFINITY
  let maxX = Number.NEGATIVE_INFINITY
  let maxY = Number.NEGATIVE_INFINITY
  let maxZ = Number.NEGATIVE_INFINITY
  const h = pose.halfSizeMeters

  for (const sx of [-1, 1] as const) {
    for (const sy of [-1, 1] as const) {
      for (const sz of [-1, 1] as const) {
        worldTransformLocalCubePointToWorld(
          sx * h,
          sy * h,
          sz * h,
          pose,
          scratch
        )
        minX = Math.min(minX, scratch.x)
        minY = Math.min(minY, scratch.y)
        minZ = Math.min(minZ, scratch.z)
        maxX = Math.max(maxX, scratch.x)
        maxY = Math.max(maxY, scratch.y)
        maxZ = Math.max(maxZ, scratch.z)
      }
    }
  }

  return { minX, minY, minZ, maxX, maxY, maxZ }
}

export function worldFloorCellIndex(coordinateMeters: number): number {
  return Math.floor(coordinateMeters / VOXEL_UNIT.cubeFootprintMeters)
}

function worldQueryPointInOrientedCube(
  px: number,
  py: number,
  pz: number,
  pose: WorldOrientedCubePose,
  epsilon = 1e-4
): boolean {
  const { position, quaternion, halfSizeMeters } = pose
  const dx = px - position.x
  const dy = py - position.y
  const dz = pz - position.z
  const ix = -quaternion.x
  const iy = -quaternion.y
  const iz = -quaternion.z
  const iw = quaternion.w
  const tx = 2 * (iy * dz - iz * dy)
  const ty = 2 * (iz * dx - ix * dz)
  const tz = 2 * (ix * dy - iy * dx)
  const localX = dx + iw * tx + (iy * tz - iz * ty)
  const localY = dy + iw * ty + (iz * tx - ix * tz)
  const localZ = dz + iw * tz + (ix * ty - iy * tx)

  return (
    Math.abs(localX) <= halfSizeMeters + epsilon &&
    Math.abs(localY) <= halfSizeMeters + epsilon &&
    Math.abs(localZ) <= halfSizeMeters + epsilon
  )
}

export function worldQueryCubeCornerInsideCellAabb(
  pose: WorldOrientedCubePose,
  minX: number,
  minY: number,
  minZ: number,
  maxX: number,
  maxY: number,
  maxZ: number
): boolean {
  const scratch = { x: 0, y: 0, z: 0 }
  const h = pose.halfSizeMeters
  for (const sx of [-1, 1] as const) {
    for (const sy of [-1, 1] as const) {
      for (const sz of [-1, 1] as const) {
        worldTransformLocalCubePointToWorld(
          sx * h,
          sy * h,
          sz * h,
          pose,
          scratch
        )
        if (
          scratch.x >= minX - 1e-6 &&
          scratch.x <= maxX + 1e-6 &&
          scratch.y >= minY - 1e-6 &&
          scratch.y <= maxY + 1e-6 &&
          scratch.z >= minZ - 1e-6 &&
          scratch.z <= maxZ + 1e-6
        ) {
          return true
        }
      }
    }
  }
  return false
}

export function worldQueryCellCornerInsideOrientedCube(
  pose: WorldOrientedCubePose,
  minX: number,
  minY: number,
  minZ: number,
  maxX: number,
  maxY: number,
  maxZ: number
): boolean {
  for (const cx of [minX, maxX] as const) {
    for (const cy of [minY, maxY] as const) {
      for (const cz of [minZ, maxZ] as const) {
        if (worldQueryPointInOrientedCube(cx, cy, cz, pose)) {
          return true
        }
      }
    }
  }
  return false
}

/** OBB-vs-AABB overlap between a unit cell and an oriented cube (full SAT). */
export function worldQueryOrientedCubeIntersectsUnitCell(
  cell: VoxelCellCoord,
  pose: WorldOrientedCubePose,
  separationEpsilon = 0
): boolean {
  const unit = VOXEL_UNIT.cubeFootprintMeters
  const minX = cell.cellX * unit
  const minY = voxelCellBottomSurfaceYMeters(cell)
  const minZ = cell.cellZ * unit
  const maxX = minX + unit
  const maxY = voxelCellTopSurfaceYMeters(cell)
  const maxZ = minZ + unit

  return worldSatOrientedCubeIntersectsAabb(
    pose,
    minX,
    minY,
    minZ,
    maxX,
    maxY,
    maxZ,
    separationEpsilon
  )
}

export function worldQueryOrientedCubeUnitCellOverlapDepth(
  cell: VoxelCellCoord,
  pose: WorldOrientedCubePose,
  separationEpsilon = 0
): number | null {
  const unit = VOXEL_UNIT.cubeFootprintMeters
  const minX = cell.cellX * unit
  const minY = voxelCellBottomSurfaceYMeters(cell)
  const minZ = cell.cellZ * unit
  const maxX = minX + unit
  const maxY = voxelCellTopSurfaceYMeters(cell)
  const maxZ = minZ + unit

  return worldSatOrientedCubeAabbOverlapDepth(
    pose,
    minX,
    minY,
    minZ,
    maxX,
    maxY,
    maxZ,
    separationEpsilon
  )
}
