import type { PlayerPosition } from "@modules/player/player.types"
import { Quaternion, Vector3 } from "@workspace/three"

const worldUp = new Vector3(0, 1, 0)
const pivotLocal = new Vector3()
const pivotWorld = new Vector3()
const centerVector = new Vector3()
const rollQuaternion = new Quaternion()
const localMove = new Vector3()
const inverseBase = new Quaternion()

export type PlayerCubeRollTransform = {
  position: Vector3
  quaternion: Quaternion
}

export function playerComputeCubeRollTransform({
  anchor,
  accumulatedQuaternion,
  halfSizeMeters,
  moveWorld,
  rollAngleRadians,
}: {
  anchor: PlayerPosition
  accumulatedQuaternion: Quaternion
  halfSizeMeters: number
  moveWorld: Vector3
  rollAngleRadians: number
}): PlayerCubeRollTransform {
  const anchorCenter = new Vector3(anchor.x, anchor.y, anchor.z)

  inverseBase.copy(accumulatedQuaternion).invert()
  localMove.copy(moveWorld).setY(0).applyQuaternion(inverseBase).normalize()

  pivotLocal
    .set(0, -halfSizeMeters, 0)
    .addScaledVector(localMove, halfSizeMeters)
  pivotWorld
    .copy(pivotLocal)
    .applyQuaternion(accumulatedQuaternion)
    .add(anchorCenter)

  centerVector.copy(anchorCenter).sub(pivotWorld)

  const rollAxis = new Vector3()
    .crossVectors(worldUp, moveWorld)
    .setY(0)
    .normalize()
  rollQuaternion.setFromAxisAngle(rollAxis, rollAngleRadians)

  const position = pivotWorld
    .clone()
    .add(centerVector.clone().applyQuaternion(rollQuaternion))
  const quaternion = accumulatedQuaternion.clone().multiply(rollQuaternion)

  return { position, quaternion }
}
