import type {
  SceneCanvasError,
  SceneCanvasPlacement,
  SceneCanvasViewState,
} from "@workspace/three/modules/scene/scene.types"
import { sceneDeriveCanvasViewState } from "@workspace/three/modules/scene/utils/scene-derive-canvas-view-state"
import type { ThemeSceneColors } from "@workspace/three/modules/theme/theme.types"
import { themeReadSceneColors } from "@workspace/three/modules/theme/utils/theme-read-scene-theme"
import { create } from "zustand"

const emptyThemeSceneColors: ThemeSceneColors = {
  background: "transparent",
  border: "transparent",
  muted: "transparent",
  primary: "transparent",
}

type SceneCanvasStoreState = {
  placement: SceneCanvasPlacement
  theme: ThemeSceneColors
  error: SceneCanvasError | null
  viewState: SceneCanvasViewState
}

type SceneCanvasStoreActions = {
  setPlacement: (placement: SceneCanvasPlacement) => void
  syncThemeFromDocument: () => void
  setError: (error: SceneCanvasError | null) => void
  resetError: () => void
}

export type SceneCanvasStore = SceneCanvasStoreState & SceneCanvasStoreActions

function buildViewState(
  theme: ThemeSceneColors,
  error: SceneCanvasError | null
): SceneCanvasViewState {
  if (error) {
    return { status: "error", error }
  }

  return sceneDeriveCanvasViewState(theme)
}

export const useSceneCanvasStore = create<SceneCanvasStore>((set) => ({
  placement: "viewport",
  theme: emptyThemeSceneColors,
  error: null,
  viewState: { status: "loading" },

  setPlacement: (placement) => {
    set({ placement })
  },

  syncThemeFromDocument: () => {
    set((state) => {
      const theme = themeReadSceneColors()
      return {
        theme,
        viewState: buildViewState(theme, state.error),
      }
    })
  },

  setError: (error) => {
    set((state) => ({
      error,
      viewState: buildViewState(state.theme, error),
    }))
  },

  resetError: () => {
    set((state) => ({
      error: null,
      viewState: buildViewState(state.theme, null),
    }))
  },
}))
