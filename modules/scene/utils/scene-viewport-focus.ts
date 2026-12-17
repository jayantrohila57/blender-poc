import { SCENE_PLAYER } from "@modules/scene/scene.constants"
import { Vector3 } from "@workspace/three"

const focusVector = new Vector3(...SCENE_PLAYER.position)

/** Fixed world point the camera frames (cube stays here; ground scrolls). */
export function sceneViewportFocusVector(target = new Vector3()): Vector3 {
  return target.copy(focusVector)
}
