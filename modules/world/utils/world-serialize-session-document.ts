import type { VoxelTileCoord } from "@modules/voxel"
import { createWorldVoxelVolume } from "@modules/world/utils/world-create-voxel-volume"
import {
  type WorldPlayableTileBounds,
  worldDerivePlayableTileBounds,
  worldLayoutForBounds,
} from "@modules/world/utils/world-derive-playable-tile-bounds"
import { worldSeedFlatPlayfieldFloor } from "@modules/world/utils/world-seed-flat-playfield-floor"
import { WORLD_DEFAULT_SPAWN_TILE } from "@modules/world/world.constants"
import {
  WORLD_SESSION_DOCUMENT_VERSION,
  type WorldSessionDocument,
  type WorldSessionDocumentCell,
} from "@modules/world/world-session-document.types"
import type {
  WorldGameSession,
  WorldVoxelVolume,
} from "@modules/world/world-voxel.types"

export function worldBuildDocument(
  volume: WorldVoxelVolume,
  bounds: WorldPlayableTileBounds,
  configuredSpawnTile: VoxelTileCoord
): WorldSessionDocument {
  const occupiedCells: WorldSessionDocumentCell[] = []
  volume.forEachOccupiedCell(({ cellX, cellY, cellZ }, blockId) => {
    occupiedCells.push({ cellX, cellY, cellZ, blockId })
  })
  occupiedCells.sort(
    (a, b) => a.cellY - b.cellY || a.cellZ - b.cellZ || a.cellX - b.cellX
  )
  const unloadedChunkKeys = volume
    .getChunks()
    .filter((chunk) => !chunk.loaded)
    .map((chunk) => chunk.key)
    .sort()

  return {
    version: WORLD_SESSION_DOCUMENT_VERSION,
    layout: worldLayoutForBounds(bounds),
    playableTileBounds: { ...bounds },
    configuredSpawnTile: { ...configuredSpawnTile },
    occupiedCells,
    ...(unloadedChunkKeys.length ? { unloadedChunkKeys } : {}),
  }
}

export function worldSerializeSessionDocument(
  session: WorldGameSession
): WorldSessionDocument {
  return worldBuildDocument(
    session.volume,
    session.bounds,
    session.getSpawnState().configuredTile
  )
}

export function worldSerializeDefaultSeededSessionDocument(): WorldSessionDocument {
  const volume = createWorldVoxelVolume()
  worldSeedFlatPlayfieldFloor(volume)
  return worldBuildDocument(
    volume,
    worldDerivePlayableTileBounds(),
    WORLD_DEFAULT_SPAWN_TILE
  )
}

export function worldStringifySessionDocument(
  document: WorldSessionDocument
): string {
  return JSON.stringify(document)
}
