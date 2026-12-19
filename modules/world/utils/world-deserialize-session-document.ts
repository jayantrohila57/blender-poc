import { createWorldVoxelVolume } from "@modules/world/utils/world-create-voxel-volume"
import { worldResolveSessionSpawn } from "@modules/world/utils/world-resolve-session-spawn"
import { createWorldSparseVoxelStorage } from "@modules/world/utils/world-sparse-voxel-storage"
import { worldValidateSessionDocument } from "@modules/world/utils/world-validate-session-document"
import type { WorldSessionDocument } from "@modules/world/world-session-document.types"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

export type WorldDeserializeSessionDocumentResult =
  | {
      ok: true
      volume: WorldVoxelVolume
      document: WorldSessionDocument
      configuredSpawnTile: WorldSessionDocument["configuredSpawnTile"]
    }
  | { ok: false; issues: { path: string; message: string }[] }

export function worldDeserializeSessionDocument(
  raw: unknown
): WorldDeserializeSessionDocumentResult {
  const validation = worldValidateSessionDocument(raw)
  if (!validation.valid) {
    return { ok: false, issues: validation.issues }
  }

  const storage = createWorldSparseVoxelStorage()
  for (const cell of validation.document.occupiedCells) {
    storage.writeBlock(cell, cell.blockId)
  }
  const volume = createWorldVoxelVolume(storage)
  volume.batch(() => {
    for (const key of validation.document.unloadedChunkKeys ?? []) {
      volume.setChunkLoaded(key, false)
    }
  })
  const spawn = worldResolveSessionSpawn(
    volume,
    validation.document.configuredSpawnTile,
    validation.document.playableTileBounds
  )
  if (spawn.resolvedTile === null) {
    return {
      ok: false,
      issues: [
        { path: "configuredSpawnTile", message: "No valid spawn in document" },
      ],
    }
  }

  return {
    ok: true,
    volume,
    document: validation.document,
    configuredSpawnTile: validation.document.configuredSpawnTile,
  }
}
