import type { VoxelBlockId, VoxelCellCoord } from "@modules/voxel"
import { worldPeekGameSession } from "@modules/world/utils/world-game-session"
import {
  worldLoadSessionDocument,
  worldResetSessionToSeededFixture,
  worldSerializeActiveSessionDocument,
} from "@modules/world/utils/world-reset-session"
import { worldPeekSessionLifecycle } from "@modules/world/utils/world-session-lifecycle"
import type { WorldSessionLifecycleSnapshot } from "@modules/world/world-session-lifecycle.types"
import type { WorldSessionDocument } from "@modules/world/world-session-document.types"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

function worldE2eEnabled(): boolean {
  return process.env.NEXT_PUBLIC_PLAYER_INPUT_E2E === "1"
}

export type WorldE2eTestApi = {
  placeBlock(cell: VoxelCellCoord, blockId: VoxelBlockId): void
  removeBlock(cell: VoxelCellCoord): boolean
  getRevision(): number
  getSpawnState(): ReturnType<WorldGameSession["getSpawnState"]>
  getSessionGeneration(): number | null
  getSessionLifecycle(): WorldSessionLifecycleSnapshot
  serializeSession(): WorldSessionDocument | null
  resetSessionToSeeded(): ReturnType<typeof worldResetSessionToSeededFixture>
  loadSessionDocument(raw: unknown): ReturnType<typeof worldLoadSessionDocument>
}

declare global {
  interface Window {
    __WORLD_E2E__?: WorldE2eTestApi
  }
}

export function worldBindE2eTestApi(session: WorldGameSession): () => void {
  if (!worldE2eEnabled() || typeof window === "undefined") {
    return () => {}
  }

  window.__WORLD_E2E__ = {
    placeBlock(cell, blockId) {
      session.volume.placeBlock(cell, blockId)
    },
    removeBlock(cell) {
      return session.volume.removeBlock(cell)
    },
    getRevision() {
      return session.getRevision()
    },
    getSpawnState() {
      return session.getSpawnState()
    },
    getSessionGeneration() {
      return worldPeekGameSession()?.getSessionGeneration() ?? null
    },
    getSessionLifecycle() {
      return worldPeekSessionLifecycle()
    },
    serializeSession() {
      return worldSerializeActiveSessionDocument()
    },
    resetSessionToSeeded() {
      return worldResetSessionToSeededFixture()
    },
    loadSessionDocument(raw) {
      return worldLoadSessionDocument(raw)
    },
  }

  return () => {
    delete window.__WORLD_E2E__
  }
}