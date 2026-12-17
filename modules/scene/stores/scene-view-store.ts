import { SCENE_VIEW_ZOOM } from "@modules/scene/scene-view.constants"
import { sceneClampViewZoom } from "@modules/scene/utils/scene-clamp-view-zoom"
import { create } from "zustand"

type SceneViewStoreState = {
  viewZoom: number
}

type SceneViewStoreActions = {
  setViewZoom: (viewZoom: number) => void
  zoomIn: () => void
  zoomOut: () => void
  resetViewZoom: () => void
}

export type SceneViewStore = SceneViewStoreState & SceneViewStoreActions

export const useSceneViewStore = create<SceneViewStore>((set) => ({
  viewZoom: SCENE_VIEW_ZOOM.default,

  setViewZoom: (viewZoom) => {
    set({ viewZoom: sceneClampViewZoom(viewZoom) })
  },

  zoomIn: () => {
    set((state) => ({
      viewZoom: sceneClampViewZoom(state.viewZoom * SCENE_VIEW_ZOOM.stepFactor),
    }))
  },

  zoomOut: () => {
    set((state) => ({
      viewZoom: sceneClampViewZoom(state.viewZoom / SCENE_VIEW_ZOOM.stepFactor),
    }))
  },

  resetViewZoom: () => {
    set({ viewZoom: SCENE_VIEW_ZOOM.default })
  },
}))
