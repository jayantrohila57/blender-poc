import type { GameEnvironmentTokens } from "@modules/environment"
import { environmentResolveActiveTokens } from "@modules/environment"
import type {
  SceneCanvasError,
  SceneCanvasPlacement,
  SceneCanvasViewState,
} from "@modules/scene/scene.types"
import { sceneDeriveCanvasViewState } from "@modules/scene/utils/scene-derive-canvas-view-state"
import { create } from "zustand"

type SceneCanvasStoreState = {
  placement: SceneCanvasPlacement
  gameEnvironment: GameEnvironmentTokens
  clientReady: boolean
  error: SceneCanvasError | null
  viewState: SceneCanvasViewState
}

type SceneCanvasStoreActions = {
  setPlacement: (placement: SceneCanvasPlacement) => void
  markClientReady: () => void
  syncGameEnvironmentFromDocument: () => void
  setError: (error: SceneCanvasError | null) => void
  resetError: () => void
}

export type SceneCanvasStore = SceneCanvasStoreState & SceneCanvasStoreActions

function buildViewState(
  clientReady: boolean,
  error: SceneCanvasError | null
): SceneCanvasViewState {
  if (error) {
    return { status: "error", error }
  }

  return sceneDeriveCanvasViewState(clientReady)
}

const emptyGameEnvironment: GameEnvironmentTokens = {
  canvasBackground: "transparent",
  ambientLight: "#ffffff",
  ambientLightIntensity: 1,
  directionalLight: "#ffffff",
  directionalLightIntensity: 1,
  fog: "#ffffff",
  fogDensity: 0,
  grid: "transparent",
  selection: "transparent",
}

export const useSceneCanvasStore = create<SceneCanvasStore>((set) => ({
  placement: "viewport",
  gameEnvironment: emptyGameEnvironment,
  clientReady: false,
  error: null,
  viewState: { status: "loading" },

  setPlacement: (placement) => {
    set({ placement })
  },

  markClientReady: () => {
    set((state) => {
      if (state.clientReady) {
        return state
      }
      const gameEnvironment = environmentResolveActiveTokens()
      return {
        clientReady: true,
        gameEnvironment,
        viewState: buildViewState(true, state.error),
      }
    })
  },

  syncGameEnvironmentFromDocument: () => {
    set({ gameEnvironment: environmentResolveActiveTokens() })
  },

  setError: (error) => {
    set((state) => ({
      error,
      viewState: buildViewState(state.clientReady, error),
    }))
  },

  resetError: () => {
    set((state) => ({
      error: null,
      viewState: buildViewState(state.clientReady, null),
    }))
  },
}))
