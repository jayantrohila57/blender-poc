import type { PlayerPosition } from "@modules/player/player.types"
import { Quaternion, Vector3 } from "@workspace/three"

const worldUp = new Vector3(0, 1, 0)
const pivotWorld = new Vector3()
const centerOffset = new Vector3()
const rollQuaternion = new Quaternion()
const rollAxis = new Vector3()
const edgeA = new Vector3()
const edgeB = new Vector3()
const edgeMid = new Vector3()
const edgeDir = new Vector3()
const cornerLocal = new Vector3()
const leadingFromCenter = new Vector3()
const corner = new Vector3()

const localCorners: Vector3[] = [
  new Vector3(-1, -1, -1),
  new Vector3(-1, -1, 1),
  new Vector3(-1, 1, -1),
  new Vector3(-1, 1, 1),
  new Vector3(1, -1, -1),
  new Vector3(1, -1, 1),
  new Vector3(1, 1, -1),
  new Vector3(1, 1, 1),
]

const localEdges: [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 4],
  [1, 3],
  [1, 5],
  [2, 3],
  [2, 6],
  [3, 7],
  [4, 5],
  [4, 6],
  [5, 7],
  [6, 7],
]

export type PlayerCubeRollTransform = {
  position: Vector3
  quaternion: Quaternion
}

function playerComputeCubeRollPivotWorld({
  anchorCenter,
  accumulatedQuaternion,
  halfSizeMeters,
  moveXZ,
}: {
  anchorCenter: Vector3
  accumulatedQuaternion: Quaternion
  halfSizeMeters: number
  moveXZ: Vector3
}): Vector3 {
  rollAxis.crossVectors(worldUp, moveXZ).normalize()
  const h = halfSizeMeters

  let bestScore = Number.NEGATIVE_INFINITY
  pivotWorld.set(0, 0, 0)
  let found = false

  for (const [indexA, indexB] of localEdges) {
    const cornerA = localCorners[indexA]
    const cornerB = localCorners[indexB]
    /* v8 ignore start -- defensive guard for malformed edge index pairs */
    if (!cornerA || !cornerB) {
      continue
    }
    /* v8 ignore end */
    edgeA
      .copy(cornerA)
      .multiplyScalar(h)
      .applyQuaternion(accumulatedQuaternion)
      .add(anchorCenter)
    edgeB
      .copy(cornerB)
      .multiplyScalar(h)
      .applyQuaternion(accumulatedQuaternion)
      .add(anchorCenter)

    edgeDir.copy(edgeB).sub(edgeA)
    const edgeLength = edgeDir.length()
    if (edgeLength < 1e-9) {
      continue
    }
    edgeDir.divideScalar(edgeLength)

    if (Math.abs(edgeDir.dot(rollAxis)) < 1 - 1e-5) {
      continue
    }

    edgeMid.copy(edgeA).add(edgeB).multiplyScalar(0.5)
    const supportY = (edgeA.y + edgeB.y) * 0.5
    leadingFromCenter.copy(edgeMid).sub(anchorCenter)
    const leading = leadingFromCenter.dot(moveXZ)
    const score = -supportY + leading * 1e-3

    if (score > bestScore) {
      bestScore = score
      pivotWorld.copy(edgeMid)
      found = true
    }
  }

  if (!found) {
    cornerLocal.set(0, -h, 0).addScaledVector(moveXZ, h)
    pivotWorld
      .copy(cornerLocal)
      .applyQuaternion(accumulatedQuaternion)
      .add(anchorCenter)
  }

  return pivotWorld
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
  const moveXZ = new Vector3(moveWorld.x, 0, moveWorld.z)
  if (moveXZ.lengthSq() < 1e-12) {
    return {
      position: anchorCenter.clone(),
      quaternion: accumulatedQuaternion.clone(),
    }
  }
  moveXZ.normalize()

  const pivot = playerComputeCubeRollPivotWorld({
    anchorCenter,
    accumulatedQuaternion,
    halfSizeMeters,
    moveXZ,
  })

  centerOffset.copy(anchorCenter).sub(pivot)

  rollAxis.crossVectors(worldUp, moveXZ).normalize()
  rollQuaternion.setFromAxisAngle(rollAxis, rollAngleRadians)

  const position = pivot
    .clone()
    .add(centerOffset.clone().applyQuaternion(rollQuaternion))
  const quaternion = rollQuaternion.clone().multiply(accumulatedQuaternion)

  return { position, quaternion }
}

/** Lowest world-space Y among the eight cube corners (support check while rolling). */
export function playerComputeCubeCornerMinY(
  position: Vector3,
  quaternion: Quaternion,
  halfSizeMeters: number
): number {
  let minY = Number.POSITIVE_INFINITY
  const h = halfSizeMeters

  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      for (const sz of [-1, 1]) {
        corner
          .set(sx * h, sy * h, sz * h)
          .applyQuaternion(quaternion)
          .add(position)
        minY = Math.min(minY, corner.y)
      }
    }
  }

  return minY
}
