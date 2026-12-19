import type {
  SceneChunkAppearance,
  SceneChunkMesh,
} from "@modules/scene/utils/scene-chunk.types"
import {
  VOXEL_BLOCK_IDS,
  VOXEL_CUBE_BODY,
  VOXEL_FACE_BY_ID,
  VOXEL_FACE_IDS,
  type VoxelBlockId,
  type VoxelCellCoord,
  type VoxelWorldPosition,
  voxelCellNeighbor,
  voxelCellToWorldPosition,
  voxelResolveBlockOpacity,
} from "@modules/voxel"
import {
  type WorldVoxelCellSnapshot,
  type WorldVoxelVolume,
  worldResolveBlockInstanceAppearance,
} from "@modules/world"

const surfaces = new Map<VoxelBlockId, SceneChunkAppearance>()
for (const id of VOXEL_BLOCK_IDS) {
  if (voxelResolveBlockOpacity(id) > 0) {
    surfaces.set(id, worldResolveBlockInstanceAppearance(id))
  }
}

// Cycle tangent axes X→Y→Z. Reverse one tangent on negative faces so
// the two indexed triangles always wind counterclockwise from outside.
const faces = VOXEL_FACE_IDS.map((id) => {
  const { axis, sign, neighborDelta } = VOXEL_FACE_BY_ID[id]
  const h = VOXEL_CUBE_BODY.cubeHalfExtentMeters
  const corner = (u: number, v: number) => {
    if (axis === "x") return { x: sign * h, y: u, z: sign * v }
    if (axis === "y") return { x: sign * v, y: sign * h, z: u }
    return { x: u, y: sign * v, z: sign * h }
  }
  return {
    id,
    normal: neighborDelta,
    corners: [corner(-h, -h), corner(h, -h), corner(h, h), corner(-h, h)],
  }
})

type MeshBuilder = {
  appearance: SceneChunkAppearance
  positions: number[]
  normals: number[]
}

function appendFace(
  builder: MeshBuilder,
  center: VoxelWorldPosition,
  face: (typeof faces)[number]
) {
  const { cellX, cellY, cellZ } = face.normal
  for (const corner of face.corners) {
    builder.positions.push(
      center.x + corner.x,
      center.y + corner.y,
      center.z + corner.z
    )
    builder.normals.push(cellX, cellY, cellZ)
  }
}

function appendCell(
  builders: Map<string, MeshBuilder>,
  volume: WorldVoxelVolume,
  cell: VoxelCellCoord,
  appearance: SceneChunkAppearance
): boolean {
  let center: VoxelWorldPosition | undefined
  let builder = builders.get(appearance.batchKey)
  for (const face of faces) {
    const neighbor = surfaces.get(
      volume.getBlockId(voxelCellNeighbor(cell, face.id))
    )
    // Keep opaque terrain behind water/glass, but not the interior of a fluid.
    if (
      neighbor &&
      (neighbor.opacity >= 1 || neighbor.batchKey === appearance.batchKey)
    ) {
      continue
    }
    if (!builder) {
      builder = { appearance, positions: [], normals: [] }
      builders.set(appearance.batchKey, builder)
    }
    center ??= voxelCellToWorldPosition(cell)
    appendFace(builder, center, face)
  }
  return center !== undefined
}

function buildIndices(vertexCount: number) {
  const Index = vertexCount > 65535 ? Uint32Array : Uint16Array
  const indices = new Index((vertexCount / 4) * 6)
  for (let i = 0, v = 0; v < vertexCount; v += 4) {
    indices[i++] = v
    indices[i++] = v + 1
    indices[i++] = v + 2
    indices[i++] = v
    indices[i++] = v + 2
    indices[i++] = v + 3
  }
  return indices
}

export function sceneChunkBuildMeshes(
  volume: WorldVoxelVolume,
  chunkKey: string,
  revision: number,
  cells: readonly WorldVoxelCellSnapshot[]
) {
  const builders = new Map<string, MeshBuilder>()
  let visibleCellCount = 0
  for (const { cell, blockId } of cells) {
    const appearance = surfaces.get(blockId)
    if (appearance && appendCell(builders, volume, cell, appearance)) {
      visibleCellCount++
    }
  }

  const meshes: SceneChunkMesh[] = []
  for (const { appearance, positions, normals } of builders.values()) {
    meshes.push({
      name: `voxel-chunk:${chunkKey}:${appearance.batchKey}`,
      chunkKey,
      revision,
      appearance,
      positions: new Float32Array(positions),
      normals: new Int8Array(normals),
      indices: buildIndices(positions.length / 3),
    })
  }
  return { meshes, visibleCellCount }
}
