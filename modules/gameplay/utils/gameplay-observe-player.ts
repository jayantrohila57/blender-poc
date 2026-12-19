import { useGameplayRuntime } from "@modules/gameplay/stores/gameplay-runtime-store"
import { gameplayHasCapability } from "@modules/gameplay/utils/gameplay-capabilities"
import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"
import { gameplayApplyGravityZoneForFloor } from "@modules/gameplay/utils/gameplay-gravity-zone-tile"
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
  worldUpdateChunkLoadWindow,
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
    if (gameplayHasCapability("gravity-zones"))
      gameplayApplyGravityZoneForFloor(floor)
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

  if (gameplayHasCapability("chunk-streaming")) {
    worldUpdateChunkLoadWindow(session, tilePosition, 2)
  }

  if (frame.collision === "void") {
    gameplayPublish({ kind: "player.void", tile: tilePosition, detail: "void" })
    gameplayApplyHazardDamage("void")
  }
}

export function gameplayResetTileProbe(): void {
  lastTile = null
}
