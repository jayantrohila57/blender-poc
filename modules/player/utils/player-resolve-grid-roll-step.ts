import { Vector3 } from "@workspace/three"

export type PlayerGridRollStep = {
  direction: Vector3
  tileDeltaX: number
  tileDeltaZ: number
}

const axisDirection = new Vector3()

export function playerResolveGridRollStep(
  moveWorld: Vector3
): PlayerGridRollStep {
  const absX = Math.abs(moveWorld.x)
  const absZ = Math.abs(moveWorld.z)

  if (absX >= absZ) {
    const sign = Math.sign(moveWorld.x) || 1
    axisDirection.set(sign, 0, 0)
    return {
      direction: axisDirection.clone(),
      tileDeltaX: sign,
      tileDeltaZ: 0,
    }
  }

  const sign = Math.sign(moveWorld.z) || 1
  axisDirection.set(0, 0, sign)
  return {
    direction: axisDirection.clone(),
    tileDeltaX: 0,
    tileDeltaZ: sign,
  }
}
