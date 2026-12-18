import { usePlayerStore } from "@modules/player/stores/player-store"
import { Vector3 } from "@workspace/three"

/** World point the isometric camera frames — tracks the player centre. */
export function sceneViewportFocusVector(target = new Vector3()): Vector3 {
  const { x, y, z } = usePlayerStore.getState().position
  return target.set(x, y, z)
}
