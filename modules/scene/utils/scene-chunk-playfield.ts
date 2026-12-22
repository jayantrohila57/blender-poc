import { VOXEL_UNIT, voxelTileToWorldPosition } from "@modules/voxel"
import {
  type WorldPlayableTileBounds,
  type WorldVoxelVolume,
  worldLayoutForBounds,
} from "@modules/world"
import { BufferAttribute, BufferGeometry } from "@workspace/three"

/** Playable bounds are inclusive and need not be symmetric or even-sized. */
export function sceneChunkPlayfield(bounds: WorldPlayableTileBounds) {
  const first = voxelTileToWorldPosition({
    tileX: bounds.minTileX,
    tileZ: bounds.minTileZ,
  })
  const last = voxelTileToWorldPosition({
    tileX: bounds.maxTileX,
    tileZ: bounds.maxTileZ,
  })
  const { widthMeters, depthMeters } = worldLayoutForBounds(bounds)
  return {
    centerX: (first.x + last.x) / 2,
    centerZ: (first.z + last.z) / 2,
    halfWidth: widthMeters / 2,
    halfDepth: depthMeters / 2,
  }
}

/** Two sets of parallel lines, linear in width + depth, even for sparse worlds. */
export function sceneChunkPlayfieldGrid(
  bounds: WorldPlayableTileBounds,
  elevation: number
) {
  const { centerX, centerZ, halfWidth, halfDepth } = sceneChunkPlayfield(bounds)
  const step = VOXEL_UNIT.tileSizeMeters
  const xCount = bounds.maxTileX - bounds.minTileX + 2
  const zCount = bounds.maxTileZ - bounds.minTileZ + 2
  const x0 = centerX - halfWidth
  const x1 = centerX + halfWidth
  const z0 = centerZ - halfDepth
  const z1 = centerZ + halfDepth
  const positions = new BufferAttribute(
    new Float32Array((xCount + zCount) * 6),
    3
  )
  let vertex = 0
  for (let i = 0; i < xCount; i++) {
    const x = x0 + i * step
    positions.setXYZ(vertex++, x, elevation, z0)
    positions.setXYZ(vertex++, x, elevation, z1)
  }
  for (let i = 0; i < zCount; i++) {
    const z = z0 + i * step
    positions.setXYZ(vertex++, x0, elevation, z)
    positions.setXYZ(vertex++, x1, elevation, z)
  }
  return new BufferGeometry().setAttribute("position", positions)
}

/** Cave tile lines are clipped to actual exposed floor cells, not the void. */
export function sceneAuthoredFloorGrid(
  volume: WorldVoxelVolume,
  elevation: number
) {
  const points: number[] = []
  const unit = VOXEL_UNIT.tileSizeMeters
  for (const chunk of volume.getChunks()) {
    if (!chunk.loaded) continue
    volume.forEachChunkCell(chunk.key, (cell) => {
      if (cell.cellY !== -1 || volume.isOccupied({ ...cell, cellY: 0 })) return
      const x = cell.cellX * unit
      const z = cell.cellZ * unit
      points.push(
        x,
        elevation,
        z,
        x + unit,
        elevation,
        z,
        x,
        elevation,
        z,
        x,
        elevation,
        z + unit
      )
    })
  }
  return new BufferGeometry().setAttribute(
    "position",
    new BufferAttribute(new Float32Array(points), 3)
  )
}
