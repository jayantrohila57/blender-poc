/**
 * Orthographic view zoom: higher = magnified (smaller frustum).
 * `default` is the camera baseline; UI shows it as 100% (formerly ~200% at zoom 1).
 */
export const SCENE_VIEW_ZOOM = {
  default: 2,
  min: 1,
  max: 5,
  stepFactor: 1.12,
} as const
