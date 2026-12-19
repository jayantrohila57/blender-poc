import type {
  SceneChunk,
  SceneChunkMaterialGroup,
} from "@modules/scene/utils/scene-chunk.types"
import { sceneChunkBuildMeshes } from "@modules/scene/utils/scene-chunk-build-meshes"
import {
  type WorldGameSession,
  type WorldVoxelCellSnapshot,
  worldBuildVoxelColliderDescriptors,
} from "@modules/world"

export type SceneWorldVoxelSyncState = {
  revision: number
  chunks: ReadonlyMap<string, SceneChunk>
  batches: SceneChunkMaterialGroup[]
  visibleCellCount: number
  /** Compatibility count for inspectors previously reporting cube instances. */
  instanceCount: number
  drawCallCount: number
  colliderCount: number
  hasVoxelFloor: boolean
  /** CPU time spent meshing changed chunks, excluding physics and GPU upload. */
  meshMs: number
}

const EMPTY_SYNC_STATE: SceneWorldVoxelSyncState = {
  revision: 0,
  chunks: new Map(),
  batches: [],
  visibleCellCount: 0,
  instanceCount: 0,
  drawCallCount: 0,
  colliderCount: 0,
  hasVoxelFloor: false,
  meshMs: 0,
}

export function sceneEmptyWorldVoxelSyncState(): SceneWorldVoxelSyncState {
  return EMPTY_SYNC_STATE
}

// Retain just the latest CPU buffers per session, never Three or Rapier handles.
const latest = new WeakMap<WorldGameSession, SceneWorldVoxelSyncState>()

export function sceneBuildWorldVoxelSyncState(
  session: WorldGameSession
): SceneWorldVoxelSyncState {
  const revision = session.getRevision()
  const previous = latest.get(session)
  if (previous?.revision === revision) return previous

  const chunks = new Map<string, SceneChunk>()
  const groups = new Map<string, SceneChunkMaterialGroup>()
  let visibleCellCount = 0
  let drawCallCount = 0
  let colliderCount = 0
  let hasVoxelFloor = false
  let meshMs = 0
  const { volume } = session
  for (const info of volume.getChunks()) {
    if (!info.loaded || !info.count) continue
    const { key } = info
    let chunk = previous?.chunks.get(key)
    if (chunk?.revision !== info.revision) {
      const occupiedCells: WorldVoxelCellSnapshot[] = []
      volume.forEachChunkCell(key, (cell, blockId) => {
        occupiedCells.push({ cell, blockId })
      })
      const start = performance.now()
      const render = sceneChunkBuildMeshes(
        volume,
        key,
        info.revision,
        occupiedCells
      )
      meshMs += performance.now() - start
      chunk = {
        key,
        revision: info.revision,
        ...render,
        ...worldBuildVoxelColliderDescriptors({ revision, occupiedCells }),
      }
    }
    chunks.set(key, chunk)
    visibleCellCount += chunk.visibleCellCount
    colliderCount += chunk.colliderCount
    hasVoxelFloor ||= chunk.hasVoxelFloor
    drawCallCount += chunk.meshes.length
    for (const mesh of chunk.meshes) {
      const { appearance } = mesh
      const group = groups.get(appearance.batchKey)
      if (group) group.meshes.push(mesh)
      else groups.set(appearance.batchKey, { appearance, meshes: [mesh] })
    }
  }

  const state = {
    revision,
    chunks,
    batches: Array.from(groups.values()),
    visibleCellCount,
    instanceCount: visibleCellCount,
    drawCallCount,
    colliderCount,
    hasVoxelFloor,
    meshMs,
  }
  latest.set(session, state)
  return state
}
