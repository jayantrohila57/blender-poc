import { useGameplayRuntime } from "@modules/gameplay/stores/gameplay-runtime-store"
import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"
import { gameplayApplyHazardDamage } from "@modules/gameplay/utils/gameplay-hazards"
import { gameplayObjectivesOnTile } from "@modules/gameplay/utils/gameplay-objectives"
import {
  gameplayFloorBlockAt,
  gameplayIsCheckpoint,
  gameplayIsDestination,
  gameplayIsHazard,
} from "@modules/gameplay/utils/gameplay-tile-blocks"
import type { PlayerStore } from "@modules/player/stores/player-store"
import type { VoxelTileCoord } from "@modules/voxel"
import {
  type WorldGameSession,
  worldAcquireRollValidationContext,
} from "@modules/world"

let lastTile: VoxelTileCoord | null = null

export function gameplayObservePlayerFrame(
  session: WorldGameSession,
  frame: PlayerStore
): void {
  const generation = session.getSessionGeneration()
  if (useGameplayRuntime.getState().sessionGeneration !== generation) return

  const world = worldAcquireRollValidationContext(session)
  const { tilePosition, motion } = frame
  if (motion.phase === "respawning") return

  if (
    !lastTile ||
    lastTile.tileX !== tilePosition.tileX ||
    lastTile.tileZ !== tilePosition.tileZ
  ) {
    lastTile = { ...tilePosition }
    gameplayPublish({
      kind: "player.tile.enter",
      tile: tilePosition,
    })
    const floor = gameplayFloorBlockAt(world, tilePosition)
    if (gameplayIsHazard(floor)) gameplayApplyHazardDamage("hazard-tile")
    if (gameplayIsCheckpoint(floor)) {
      useGameplayRuntime.setState({ checkpointTile: { ...tilePosition } })
      gameplayPublish({ kind: "checkpoint.activate", tile: tilePosition })
    }
    const destination = gameplayIsDestination(floor)
    gameplayObjectivesOnTile(
      tilePosition,
      gameplayIsCheckpoint(floor) || destination
    )
  }

  if (frame.collision === "void") {
    gameplayPublish({ kind: "player.void", tile: tilePosition, detail: "void" })
    gameplayApplyHazardDamage("void")
  }
}

export function gameplayResetTileProbe(): void {
  lastTile = null
}
