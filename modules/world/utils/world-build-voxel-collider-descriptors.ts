import {
  VOXEL_BOUNDARY_PHYSICS,
  VOXEL_CUBE_BODY,
  voxelCellToWorldPosition,
  voxelGetBlockDefinition,
} from "@modules/voxel"
import { worldSnapshotHasVoxelFloor } from "@modules/world/utils/world-snapshot-has-voxel-floor"
import type {
  WorldVoxelCellSnapshot,
  WorldVoxelSnapshot,
} from "@modules/world/world-voxel.types"
import type {
  WorldVoxelColliderBuildResult,
  WorldVoxelColliderDescriptor,
} from "@modules/world/world-voxel-collider.types"

type Cuboid = WorldVoxelCellSnapshot & {
  width: number
  depth: number
  height: number
}

/** Sweep X runs in Z, then stack equal rectangles in Y. No dense world allocation. */
function mergeRows(snapshot: WorldVoxelSnapshot): Cuboid[] {
  const cells = snapshot.occupiedCells
    .filter(
      ({ blockId }) => voxelGetBlockDefinition(blockId).physical.collision
    )
    .sort(
      ({ cell: a }, { cell: b }) =>
        a.cellY - b.cellY || a.cellZ - b.cellZ || a.cellX - b.cellX
    )
  const rows: Cuboid[] = []
  let row: Cuboid | undefined
  for (const { cell, blockId } of cells) {
    if (
      row?.blockId === blockId &&
      row.cell.cellY === cell.cellY &&
      row.cell.cellZ === cell.cellZ &&
      row.cell.cellX + row.width === cell.cellX
    ) {
      row.width++
    } else {
      row = { cell, blockId, width: 1, height: 1, depth: 1 }
      rows.push(row)
    }
  }
  return rows
}

function mergeSpans(spans: Cuboid[], axis: "cellZ" | "cellY"): Cuboid[] {
  const merged: Cuboid[] = []
  const tails = new Map<string, Cuboid>()
  const size = axis === "cellZ" ? "depth" : "height"
  for (const span of spans) {
    const { cell, width, depth, blockId } = span
    const key =
      axis === "cellZ"
        ? `${cell.cellX},${width},${cell.cellY}`
        : `${cell.cellX},${width},${cell.cellZ},${depth}`
    const tail = tails.get(key)
    if (
      tail?.blockId === blockId &&
      tail.cell[axis] + tail[size] === cell[axis]
    ) {
      tail[size] += span[size]
    } else {
      tails.set(key, span)
      merged.push(span)
    }
  }
  return merged
}

function describeCuboid({
  cell,
  blockId,
  width,
  height,
  depth,
}: Cuboid): WorldVoxelColliderDescriptor {
  const half = VOXEL_CUBE_BODY.cubeHalfExtentMeters
  const start = voxelCellToWorldPosition(cell)
  return {
    cell: { ...cell },
    blockId,
    halfExtents: [width * half, height * half, depth * half],
    position: [
      start.x + (width - 1) * half,
      start.y + (height - 1) * half,
      start.z + (depth - 1) * half,
    ],
    friction:
      voxelGetBlockDefinition(blockId).physical.friction ??
      VOXEL_BOUNDARY_PHYSICS.friction,
    restitution: VOXEL_BOUNDARY_PHYSICS.restitution,
  }
}

/** `cell` identifies the minimum corner. Only identical blocks share a cuboid. */
export function worldBuildVoxelColliderDescriptors(
  snapshot: WorldVoxelSnapshot
): WorldVoxelColliderBuildResult {
  const slabs = mergeSpans(mergeRows(snapshot), "cellZ")
  const colliders = mergeSpans(slabs, "cellY").map(describeCuboid)
  return {
    colliders,
    colliderCount: colliders.length,
    hasVoxelFloor: worldSnapshotHasVoxelFloor(snapshot),
  }
}
