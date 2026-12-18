import { SCENE_VIEW_ZOOM } from "@modules/scene/scene-view.constants"

export function sceneFormatViewZoomPercent(viewZoom: number): string {
  const baseline = SCENE_VIEW_ZOOM.default
  return `${Math.round((viewZoom / baseline) * 100)}%`
}
