import { GAME_PROTOTYPE_DEFAULT_CONFIG } from "@modules/game-prototype/game-prototype.constants"
import type {
  GamePrototypeLifecyclePhase,
  GamePrototypeRuntimeConfig,
  GamePrototypeSessionMeta,
} from "@modules/game-prototype/game-prototype.types"
import { create } from "zustand"

type GamePrototypeRuntimeState = Readonly<{
  lifecycle: GamePrototypeLifecyclePhase
  previewMode: boolean
  config: GamePrototypeRuntimeConfig
  meta: GamePrototypeSessionMeta
  statusMessage: string | null
}>

const INITIAL_META: GamePrototypeSessionMeta = {
  startedAtMs: null,
  elapsedPlayingMs: 0,
  sessionId: null,
}

export const useGamePrototypeRuntime = create<GamePrototypeRuntimeState>(
  () => ({
    lifecycle: "initializing",
    previewMode: false,
    config: { ...GAME_PROTOTYPE_DEFAULT_CONFIG },
    meta: { ...INITIAL_META },
    statusMessage: null,
  })
)

export function gamePrototypePeekRuntime(): GamePrototypeRuntimeState {
  return useGamePrototypeRuntime.getState()
}

export function gamePrototypeSetLifecycle(
  lifecycle: GamePrototypeLifecyclePhase
): void {
  useGamePrototypeRuntime.setState({ lifecycle })
}

export function gamePrototypeSetPreviewMode(previewMode: boolean): void {
  useGamePrototypeRuntime.setState({ previewMode })
}

export function gamePrototypeSetStatusMessage(
  statusMessage: string | null
): void {
  useGamePrototypeRuntime.setState({ statusMessage })
}

export function gamePrototypePatchConfig(
  patch: Partial<GamePrototypeRuntimeConfig>
): void {
  useGamePrototypeRuntime.setState((state) => ({
    config: { ...state.config, ...patch },
  }))
}

export function gamePrototypeReplaceWorldGeneration(
  generation: GamePrototypeRuntimeConfig["world"]["generation"]
): void {
  useGamePrototypeRuntime.setState((state) => ({
    config: {
      ...state.config,
      world: { ...state.config.world, generation },
    },
  }))
}

export function gamePrototypeResetMeta(): void {
  useGamePrototypeRuntime.setState({ meta: { ...INITIAL_META } })
}

export function gamePrototypeMarkSessionStarted(sessionId: string): void {
  useGamePrototypeRuntime.setState({
    meta: {
      sessionId,
      startedAtMs: Date.now(),
      elapsedPlayingMs: 0,
    },
    lifecycle: "playing",
  })
}
