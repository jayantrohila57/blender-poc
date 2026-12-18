import type { VoxelBlockId, VoxelCellCoord } from "@modules/voxel"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

function worldE2eEnabled(): boolean {
  return process.env.NEXT_PUBLIC_PLAYER_INPUT_E2E === "1"
}

export type WorldE2eTestApi = {
  placeBlock(cell: VoxelCellCoord, blockId: VoxelBlockId): void
  removeBlock(cell: VoxelCellCoord): boolean
  getRevision(): number
  getSpawnState(): ReturnType<WorldGameSession["getSpawnState"]>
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
  }

  return () => {
    delete window.__WORLD_E2E__
  }
}
