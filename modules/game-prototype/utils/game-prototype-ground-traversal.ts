import { useGameplayRuntime } from "@modules/gameplay"
import { type PlayerFrame, usePlayerStore } from "@modules/player"
import type { VoxelTileCoord } from "@modules/voxel"
import {
  useWorldTrail,
  type WorldFlatGroundProfile,
  type WorldGameSession,
  worldFlatGroundChunkKey,
  worldPeekGameSession,
  worldSyncFlatGroundWindow,
  worldTrailCancelFlight,
  worldTrailFinishFlight,
  worldTrailRecord,
  worldTrailTrackFlight,
} from "@modules/world"

/** Stream terrain while airborne too, but create footprints only on actual contact. */
export function gamePrototypeBindGroundTraversal(
  session: WorldGameSession,
  ground: WorldFlatGroundProfile,
  initial: VoxelTileCoord
) {
  worldSyncFlatGroundWindow(
    session.volume,
    ground,
    initial,
    true,
    useGameplayRuntime.getState().checkpointTile
  )
  let previous = initial
  let chunk = worldFlatGroundChunkKey(initial)
  let recovering = true
  return usePlayerStore.subscribe((state) => {
    if (worldPeekGameSession() !== session) return
    if (state.motion.phase === "respawning") {
      recovering = true
      worldTrailCancelFlight()
      return
    }
    const tile = state.tilePosition
    const nextChunk = worldFlatGroundChunkKey(tile)
    if (chunk !== nextChunk) {
      chunk = nextChunk
      worldSyncFlatGroundWindow(
        session.volume,
        ground,
        tile,
        false,
        useGameplayRuntime.getState().checkpointTile
      )
    }
    const contact = classifyContact(
      state,
      Boolean(ground.authored || ground.terrain)
    )
    if (contact === "flight") worldTrailTrackFlight(previous, tile)
    else if (contact === "recover") {
      recovering = true
      worldTrailCancelFlight()
    } else if (recovering) recovering = false
    else if (contact === "ground") recordGroundContact(previous, tile)
    previous = tile
  })
}

function classifyContact(state: PlayerFrame, hasDeepTerrain: boolean) {
  if (state.motion.phase === "jumping") return "flight"
  if (state.motion.phase === "falling")
    return useWorldTrail.getState().flight ? "flight" : "recover"
  if (state.supportTopYMeters === null) return "none"
  if (hasDeepTerrain && state.supportTopYMeters < -0.01) return "recover"
  return "ground"
}

function recordGroundContact(previous: VoxelTileCoord, tile: VoxelTileCoord) {
  if (useWorldTrail.getState().flight) {
    worldTrailFinishFlight(tile)
  } else if (
    Math.abs(tile.tileX - previous.tileX) +
      Math.abs(tile.tileZ - previous.tileZ) ===
    1
  ) {
    worldTrailRecord(previous, tile)
  }
}
