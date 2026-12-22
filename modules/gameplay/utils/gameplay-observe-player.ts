import { useGameplayRuntime } from "@modules/gameplay/stores/gameplay-runtime-store"
import { gameplayHasCapability } from "@modules/gameplay/utils/gameplay-capabilities"
import { gameplayDeathStep } from "@modules/gameplay/utils/gameplay-death"
import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"
import { gameplayGroundFeaturesObserve } from "@modules/gameplay/utils/gameplay-ground-features"
import { gameplayApplyHazardDamage } from "@modules/gameplay/utils/gameplay-hazards"
import {
  gameplayObserveMotionTransitions,
  gameplayResetMotionProbe,
} from "@modules/gameplay/utils/gameplay-observe-player-motion"
import { gameplayObserveTileEnter } from "@modules/gameplay/utils/gameplay-observe-player-tile"
import { gameplayAttributesRegenStep } from "@modules/gameplay/utils/gameplay-player-attributes-regen"
import { gameplayPickupObserve } from "@modules/gameplay/utils/gameplay-resource-pickups"
import { PHYSICS_WORLD } from "@modules/physics"
import type { PlayerStore } from "@modules/player/stores/player-store"
import type { VoxelTileCoord } from "@modules/voxel"
import {
  type WorldGameSession,
  worldAcquireRollValidationContext,
  worldUpdateChunkLoadWindow,
  worldZoneObserve,
} from "@modules/world"

let lastTile: VoxelTileCoord | null = null

export function gameplayObservePlayerFrame(
  session: WorldGameSession,
  frame: PlayerStore
): void {
  const generation = session.getSessionGeneration()
  if (useGameplayRuntime.getState().sessionGeneration !== generation) return

  if (gameplayDeathStep(PHYSICS_WORLD.fixedTimestepSeconds)) return
  gameplayAttributesRegenStep(PHYSICS_WORLD.fixedTimestepSeconds)

  const world = worldAcquireRollValidationContext(session)
  const { tilePosition, motion } = frame

  if (gameplayObserveMotionTransitions(motion)) {
    gameplayGroundFeaturesObserve(frame)
    return
  }
  gameplayGroundFeaturesObserve(frame)
  worldZoneObserve(tilePosition)
  gameplayPickupObserve(frame)

  // Airborne column crossings are not floor contact: defer hazards, checkpoints and objectives until landing.
  if (
    motion.phase !== "jumping" &&
    motion.phase !== "falling" &&
    tileChanged(lastTile, tilePosition)
  ) {
    gameplayObserveTileEnter(session, world, lastTile, tilePosition)
    lastTile = { ...tilePosition }
  }

  if (gameplayHasCapability("chunk-streaming")) {
    worldUpdateChunkLoadWindow(session, tilePosition, 2)
  }

  if (frame.collision === "void") {
    gameplayPublish({ kind: "player.void", tile: tilePosition, detail: "void" })
    gameplayApplyHazardDamage("void")
  }
}

function tileChanged(
  previous: VoxelTileCoord | null,
  next: VoxelTileCoord
): boolean {
  return (
    !previous || previous.tileX !== next.tileX || previous.tileZ !== next.tileZ
  )
}

export function gameplayResetTileProbe(): void {
  lastTile = null
  gameplayResetMotionProbe()
}
