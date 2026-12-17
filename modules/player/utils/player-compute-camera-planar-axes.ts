import type { Camera } from "@workspace/three"
import { Vector3 } from "@workspace/three"

const worldUp = new Vector3(0, 1, 0)
const lookDirection = new Vector3()
const forwardAxis = new Vector3()
const rightAxis = new Vector3()

export type PlayerCameraPlanarAxes = {
  forward: Vector3
  right: Vector3
}

export function playerComputeCameraPlanarAxes(
  camera: Camera,
  target: PlayerCameraPlanarAxes = {
    forward: new Vector3(),
    right: new Vector3(),
  }
): PlayerCameraPlanarAxes {
  camera.getWorldDirection(lookDirection)
  forwardAxis.set(lookDirection.x, 0, lookDirection.z)

  if (forwardAxis.lengthSq() < 1e-8) {
    forwardAxis.set(0, 0, -1)
  } else {
    forwardAxis.normalize()
  }

  rightAxis.crossVectors(worldUp, forwardAxis).normalize()

  target.forward.copy(forwardAxis)
  target.right.copy(rightAxis)

  return target
}
