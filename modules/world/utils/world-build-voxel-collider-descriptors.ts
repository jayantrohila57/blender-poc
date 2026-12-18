import {
  VOXEL_BOUNDARY_PHYSICS,
  VOXEL_UNIT,
  voxelGetBlockDefinition,
} from "@modules/voxel"
import { voxelCellToWorldPosition } from "@modules/voxel/utils/voxel-cell-world-coordinates"
import { worldSnapshotHasVoxelFloor } from "@modules/world/utils/world-snapshot-has-voxel-floor"
import type { WorldVoxelColliderBuildResult } from "@modules/world/world-voxel-collider.types"
import type { WorldVoxelColliderDescriptor } from "@modules/world/world-voxel-collider.types"
import type { WorldVoxelSnapshot } from "@modules/world/world-voxel.types"

function worldResolveColliderFriction(blockId: WorldVoxelColliderDescriptor["blockId"]): number {
  const friction = voxelGetBlockDefinition(blockId).physical.friction
  return friction ?? VOXEL_BOUNDARY_PHYSICS.friction
}

export function worldBuildVoxelColliderDescriptors(
  snapshot: WorldVoxelSnapshot
): WorldVoxelColliderBuildResult {
  const half = VOXEL_UNIT.cubeFootprintMeters / 2
  const halfExtents: [number, number, number] = [half, half, half]
  const colliders: WorldVoxelColliderDescriptor[] = []

  for (const entry of snapshot.occupiedCells) {
    if (entry.blockId === "air") {
      continue
    }

    const block = voxelGetBlockDefinition(entry.blockId)
    if (!block.physical.collision) {
      continue
    }

    const world = voxelCellToWorldPosition(entry.cell)
    colliders.push({
      blockId: entry.blockId,
      cell: {
        cellX: entry.cell.cellX,
        cellY: entry.cell.cellY,
        cellZ: entry.cell.cellZ,
      },
      halfExtents,
      position: [world.x, world.y, world.z],
      friction: worldResolveColliderFriction(entry.blockId),
      restitution: VOXEL_BOUNDARY_PHYSICS.restitution,
    })
  }

  colliders.sort((left, right) => {
    const key = (descriptor: WorldVoxelColliderDescriptor) =>
      `${descriptor.cell.cellX},${descriptor.cell.cellY},${descriptor.cell.cellZ}`
    return key(left).localeCompare(key(right))
  })

  return {
    colliders,
    colliderCount: colliders.length,
    hasVoxelFloor: worldSnapshotHasVoxelFloor(snapshot),
  }
}