import type { SceneChunkMaterialGroup } from "@modules/scene/utils/scene-chunk.types"
import { sceneChunkBuildMeshes } from "@modules/scene/utils/scene-chunk-build-meshes"
import type { WorldVoxelVolume } from "@modules/world"
import type { WorldVoxelCellSnapshot } from "@modules/world/world-voxel.types"
import type {
  ShowcaseRenderDiagnostics,
  ShowcaseSceneBounds,
} from "../contracts/showcase.types"
import { showcaseComputeSceneBounds } from "./showcase-scene-bounds"

export type ShowcaseRenderState = Readonly<{
  batches: SceneChunkMaterialGroup[]
  bounds: ShowcaseSceneBounds | null
  diagnostics: ShowcaseRenderDiagnostics
}>

export function showcaseBuildRenderState(
  volume: WorldVoxelVolume
): ShowcaseRenderState {
  const groups = new Map<string, SceneChunkMaterialGroup>()
  let visibleCellCount = 0
  let drawCallCount = 0
  let triangleCount = 0
  const start = performance.now()

  for (const info of volume.getChunks()) {
    if (!info.loaded || !info.count) continue
    const occupiedCells: WorldVoxelCellSnapshot[] = []
    volume.forEachChunkCell(info.key, (cell, blockId) => {
      occupiedCells.push({ cell, blockId })
    })
    const render = sceneChunkBuildMeshes(
      volume,
      info.key,
      info.revision,
      occupiedCells
    )
    visibleCellCount += render.visibleCellCount
    drawCallCount += render.meshes.length
    for (const mesh of render.meshes) {
      triangleCount += mesh.indices.length / 3
      const { appearance } = mesh
      const group = groups.get(appearance.batchKey)
      if (group) group.meshes.push(mesh)
      else groups.set(appearance.batchKey, { appearance, meshes: [mesh] })
    }
  }

  return {
    batches: Array.from(groups.values()),
    bounds: showcaseComputeSceneBounds(volume),
    diagnostics: {
      drawCallCount,
      visibleCellCount,
      meshMs: performance.now() - start,
      triangleCount: Math.round(triangleCount),
    },
  }
}
