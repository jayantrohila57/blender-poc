import { useGameplayRuntime } from "@modules/gameplay/stores/gameplay-runtime-store"
import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"
import { gameplayAttributesReviveAfterRespawn } from "@modules/gameplay/utils/gameplay-player-attributes-api"
import {
  type PlayerFrame,
  playerAcquireInputBlock,
  playerRequestRespawn,
  usePlayerStore,
} from "@modules/player"
import { worldPeekGameSession } from "@modules/world"
import { create } from "zustand"

const DEATH_SCAN_SECONDS = 1.85
const REDUCED_MOTION_SECONDS = 0.25

type DeathSequence = Readonly<{
  position: PlayerFrame["position"]
  orientation: PlayerFrame["orientationQuaternion"]
  duration: number
  reducedMotion: boolean
}>

export const useGameplayDeathSequence = create<{
  active: DeathSequence | null
}>(() => ({ active: null }))
let handledForGeneration: number | null = null
let awaitingRespawnIdle = false
let elapsed = 0
let releaseInput: (() => void) | null = null

export function gameplayTriggerDeathRespawn(reason: string): void {
  const session = worldPeekGameSession()
  if (!session) return
  const generation = session.getSessionGeneration()
  if (handledForGeneration === generation) return
  handledForGeneration = generation
  elapsed = 0
  const frame = usePlayerStore.getState()
  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  useGameplayDeathSequence.setState({
    active: {
      position: { ...frame.position },
      orientation: { ...frame.orientationQuaternion },
      duration: reducedMotion ? REDUCED_MOTION_SECONDS : DEATH_SCAN_SECONDS,
      reducedMotion,
    },
  })
  releaseInput = playerAcquireInputBlock()
  gameplayPublish({ kind: "player.death", detail: reason })
}

/** Hold recovery until the visible death sequence has finished. */
export function gameplayDeathStep(dt: number): boolean {
  const active = useGameplayDeathSequence.getState().active
  if (!active || awaitingRespawnIdle) return false
  elapsed = Math.min(active.duration, elapsed + dt)
  if (elapsed < active.duration) return true
  const session = worldPeekGameSession()
  const target =
    useGameplayRuntime.getState().checkpointTile ??
    session?.getSpawnState().resolvedTile ??
    undefined
  awaitingRespawnIdle = playerRequestRespawn(target)
  return true
}

export function gameplayDeathProgress(): number {
  const active = useGameplayDeathSequence.getState().active
  return active ? Math.min(1, elapsed / active.duration) : 1
}

export function gameplayOnPlayerRespawnIdle(): void {
  if (!awaitingRespawnIdle) return
  gameplayAttributesReviveAfterRespawn()
  gameplayResetDeathLatch()
}

export function gameplayResetDeathLatch(): void {
  handledForGeneration = null
  awaitingRespawnIdle = false
  elapsed = 0
  releaseInput?.()
  releaseInput = null
  useGameplayDeathSequence.setState({ active: null })
}
