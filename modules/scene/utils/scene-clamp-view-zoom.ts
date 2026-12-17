import { SCENE_VIEW_ZOOM } from "@modules/scene/scene-view.constants"

export function sceneClampViewZoom(viewZoom: number): number {
  return Math.min(SCENE_VIEW_ZOOM.max, Math.max(SCENE_VIEW_ZOOM.min, viewZoom))
}
