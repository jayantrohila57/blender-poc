import { usePlayerStore } from "@modules/player/stores/player-store"
import { playerApplySpawnRecovery } from "@modules/player/utils/player-apply-spawn-recovery"
import { playerIsGameplayInputBlockedFromDocument } from "@modules/player/utils/player-is-gameplay-input-blocked"
import {
  type PlayerInputDirection,
  playerDirectionalInputPeekPending,
  playerDirectionalInputSubmit,
} from "@modules/player/utils/player-directional-input"
import type { VoxelBlockId, VoxelCellCoord } from "@modules/voxel"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

function playerE2eEnabled(): boolean {
  return process.env.NEXT_PUBLIC_PLAYER_INPUT_E2E === "1"
}

export type PlayerE2eTestApi = {
  getTilePosition(): { tileX: number; tileZ: number }
  getSpawnState(): ReturnType<WorldGameSession["getSpawnState"]>
  placeBlock(cell: VoxelCellCoord, blockId: VoxelBlockId): void
  removeBlock(cell: VoxelCellCoord): boolean
  applySpawnRecovery(): ReturnType<typeof playerApplySpawnRecovery>
  isGameplayInputBlocked(): boolean
  submitDirection(direction: PlayerInputDirection): void
  peekPendingDirection(): PlayerInputDirection | null
}

declare global {
  interface Window {
    __PLAYER_E2E__?: PlayerE2eTestApi
  }
}

export function playerBindE2eTestApi(session: WorldGameSession): () => void {
  if (!playerE2eEnabled() || typeof window === "undefined") {
    return () => {}
  }

  window.__PLAYER_E2E__ = {
    getTilePosition() {
      return { ...usePlayerStore.getState().tilePosition }
    },
    getSpawnState() {
      return session.getSpawnState()
    },
    placeBlock(cell, blockId) {
      session.volume.placeBlock(cell, blockId)
    },
    removeBlock(cell) {
      return session.volume.removeBlock(cell)
    },
    applySpawnRecovery() {
      return playerApplySpawnRecovery(session)
    },
    isGameplayInputBlocked() {
      return playerIsGameplayInputBlockedFromDocument()
    },
    submitDirection(direction) {
      playerDirectionalInputSubmit(direction, "keyboard")
    },
    peekPendingDirection() {
      return playerDirectionalInputPeekPending()
    },
  }

  return () => {
    delete window.__PLAYER_E2E__
  }
}
