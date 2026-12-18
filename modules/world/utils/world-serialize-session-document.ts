import { worldDerivePlayableTileBounds } from "@modules/world/utils/world-derive-playable-tile-bounds"
import { worldSeedFlatPlayfieldFloor } from "@modules/world/utils/world-seed-flat-playfield-floor"
import { createWorldVoxelVolume } from "@modules/world/utils/world-create-voxel-volume"
import { createWorldSparseVoxelStorage } from "@modules/world/utils/world-sparse-voxel-storage"
import {
  WORLD_DEFAULT_SPAWN_TILE,
  WORLD_LAYOUT,
} from "@modules/world/world.constants"
import {
  WORLD_SESSION_DOCUMENT_VERSION,
  type WorldSessionDocument,
} from "@modules/world/world-session-document.types"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

function worldBuildDocumentFromSnapshot(
  session: WorldGameSession
): WorldSessionDocument {
  const snapshot = session.createSnapshot()
  const occupiedCells = [...snapshot.occupiedCells]
    .map(({ cell, blockId }) => ({
      cellX: cell.cellX,
      cellY: cell.cellY,
      cellZ: cell.cellZ,
      blockId,
    }))
    .sort(
      (a, b) =>
        a.cellY - b.cellY ||
        a.cellZ - b.cellZ ||
        a.cellX - b.cellX
    )

  return {
    version: WORLD_SESSION_DOCUMENT_VERSION,
    layout: { ...WORLD_LAYOUT },
    playableTileBounds: worldDerivePlayableTileBounds(),
    configuredSpawnTile: { ...session.getSpawnState().configuredTile },
    occupiedCells,
  }
}

export function worldSerializeSessionDocument(
  session: WorldGameSession
): WorldSessionDocument {
  return worldBuildDocumentFromSnapshot(session)
}

export function worldSerializeDefaultSeededSessionDocument(): WorldSessionDocument {
  const volume = createWorldVoxelVolume(createWorldSparseVoxelStorage())
  worldSeedFlatPlayfieldFloor(volume)
  return {
    version: WORLD_SESSION_DOCUMENT_VERSION,
    layout: { ...WORLD_LAYOUT },
    playableTileBounds: worldDerivePlayableTileBounds(),
    configuredSpawnTile: { ...WORLD_DEFAULT_SPAWN_TILE },
    occupiedCells: volume
      .createSnapshot()
      .occupiedCells.map(({ cell, blockId }) => ({
        cellX: cell.cellX,
        cellY: cell.cellY,
        cellZ: cell.cellZ,
        blockId,
      }))
      .sort(
        (a, b) =>
          a.cellY - b.cellY ||
          a.cellZ - b.cellZ ||
          a.cellX - b.cellX
      ),
  }
}

export function worldStringifySessionDocument(
  document: WorldSessionDocument
): string {
  return JSON.stringify(document)
}