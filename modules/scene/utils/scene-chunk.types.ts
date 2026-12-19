import type {
  WorldVoxelColliderBuildResult,
  worldResolveBlockInstanceAppearance,
} from "@modules/world"

export type SceneChunkAppearance = ReturnType<
  typeof worldResolveBlockInstanceAppearance
>

/** CPU buffers only. Each mounted canvas owns its Three geometry and materials. */
export type SceneChunkMesh = {
  name: string
  chunkKey: string
  revision: number
  appearance: SceneChunkAppearance
  positions: Float32Array
  normals: Int8Array
  indices: Uint16Array | Uint32Array
}

export type SceneChunk = WorldVoxelColliderBuildResult & {
  key: string
  revision: number
  meshes: SceneChunkMesh[]
  visibleCellCount: number
}

export type SceneChunkMaterialGroup = {
  appearance: SceneChunkAppearance
  meshes: SceneChunkMesh[]
}
