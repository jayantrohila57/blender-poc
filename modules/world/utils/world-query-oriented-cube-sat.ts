import type { WorldOrientedCubePose } from "@modules/world/utils/world-query-oriented-cube-math"

type WorldSatVec3 = Readonly<{
  x: number
  y: number
  z: number
}>

function worldSatDot(a: WorldSatVec3, b: WorldSatVec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z
}

function worldSatLengthSquared(vector: WorldSatVec3): number {
  return worldSatDot(vector, vector)
}

function worldSatCross(a: WorldSatVec3, b: WorldSatVec3): WorldSatVec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  }
}

function worldSatObbWorldAxes(
  pose: WorldOrientedCubePose
): [WorldSatVec3, WorldSatVec3, WorldSatVec3] {
  const q = pose.quaternion
  const xx = q.x * q.x
  const yy = q.y * q.y
  const zz = q.z * q.z
  const xy = q.x * q.y
  const xz = q.x * q.z
  const yz = q.y * q.z
  const wx = q.w * q.x
  const wy = q.w * q.y
  const wz = q.w * q.z

  return [
    {
      x: 1 - 2 * (yy + zz),
      y: 2 * (xy + wz),
      z: 2 * (xz - wy),
    },
    {
      x: 2 * (xy - wz),
      y: 1 - 2 * (xx + zz),
      z: 2 * (yz + wx),
    },
    {
      x: 2 * (xz + wy),
      y: 2 * (yz - wx),
      z: 1 - 2 * (xx + yy),
    },
  ]
}

function worldSatProjectOntoAxis(
  axis: WorldSatVec3,
  aabbMinX: number,
  aabbMinY: number,
  aabbMinZ: number,
  aabbMaxX: number,
  aabbMaxY: number,
  aabbMaxZ: number,
  obbCenter: WorldSatVec3,
  obbAxes: readonly [WorldSatVec3, WorldSatVec3, WorldSatVec3],
  obbHalf: number
): { gap: number; overlap: number } {
  const axisX = axis.x
  const axisY = axis.y
  const axisZ = axis.z

  const aabbCenter = {
    x: (aabbMinX + aabbMaxX) * 0.5,
    y: (aabbMinY + aabbMaxY) * 0.5,
    z: (aabbMinZ + aabbMaxZ) * 0.5,
  }
  const aabbHalf = {
    x: (aabbMaxX - aabbMinX) * 0.5,
    y: (aabbMaxY - aabbMinY) * 0.5,
    z: (aabbMaxZ - aabbMinZ) * 0.5,
  }

  const aabbRadius =
    aabbHalf.x * Math.abs(axisX) +
    aabbHalf.y * Math.abs(axisY) +
    aabbHalf.z * Math.abs(axisZ)

  const obbRadius =
    obbHalf *
    (Math.abs(worldSatDot(axis, obbAxes[0])) +
      Math.abs(worldSatDot(axis, obbAxes[1])) +
      Math.abs(worldSatDot(axis, obbAxes[2])))

  const centerDelta = {
    x: obbCenter.x - aabbCenter.x,
    y: obbCenter.y - aabbCenter.y,
    z: obbCenter.z - aabbCenter.z,
  }
  const centerDistance = Math.abs(worldSatDot(axis, centerDelta))
  const gap = centerDistance - (aabbRadius + obbRadius)
  const overlap = -gap
  return { gap, overlap }
}

function worldSatAxisSeparates(
  axis: WorldSatVec3,
  aabbMinX: number,
  aabbMinY: number,
  aabbMinZ: number,
  aabbMaxX: number,
  aabbMaxY: number,
  aabbMaxZ: number,
  obbCenter: WorldSatVec3,
  obbAxes: readonly [WorldSatVec3, WorldSatVec3, WorldSatVec3],
  obbHalf: number,
  separationEpsilon: number
): boolean {
  const length = Math.sqrt(worldSatLengthSquared(axis))
  const normalized = {
    x: axis.x / length,
    y: axis.y / length,
    z: axis.z / length,
  }

  const projection = worldSatProjectOntoAxis(
    normalized,
    aabbMinX,
    aabbMinY,
    aabbMinZ,
    aabbMaxX,
    aabbMaxY,
    aabbMaxZ,
    obbCenter,
    obbAxes,
    obbHalf
  )

  if (projection.gap > separationEpsilon) {
    return true
  }

  return false
}

/**
 * Full oriented-cube (OBB) vs axis-aligned box SAT including edge–edge axes.
 * Returns the smallest positive overlap depth across tested axes, or `null` when separated.
 */
export function worldSatOrientedCubeAabbOverlapDepth(
  pose: WorldOrientedCubePose,
  aabbMinX: number,
  aabbMinY: number,
  aabbMinZ: number,
  aabbMaxX: number,
  aabbMaxY: number,
  aabbMaxZ: number,
  separationEpsilon = 0
): number | null {
  const obbAxes = worldSatObbWorldAxes(pose)
  const obbCenter = {
    x: pose.position.x,
    y: pose.position.y,
    z: pose.position.z,
  }
  const obbHalf = pose.halfSizeMeters

  const worldX: WorldSatVec3 = { x: 1, y: 0, z: 0 }
  const worldY: WorldSatVec3 = { x: 0, y: 1, z: 0 }
  const worldZ: WorldSatVec3 = { x: 0, y: 0, z: 1 }

  const axisCandidates: WorldSatVec3[] = [
    worldX,
    worldY,
    worldZ,
    obbAxes[0],
    obbAxes[1],
    obbAxes[2],
    worldSatCross(worldX, obbAxes[0]),
    worldSatCross(worldX, obbAxes[1]),
    worldSatCross(worldX, obbAxes[2]),
    worldSatCross(worldY, obbAxes[0]),
    worldSatCross(worldY, obbAxes[1]),
    worldSatCross(worldY, obbAxes[2]),
    worldSatCross(worldZ, obbAxes[0]),
    worldSatCross(worldZ, obbAxes[1]),
    worldSatCross(worldZ, obbAxes[2]),
  ]

  let minOverlap: number | null = null

  for (const axis of axisCandidates) {
    if (worldSatLengthSquared(axis) < 1e-12) {
      continue
    }

    const length = Math.sqrt(worldSatLengthSquared(axis))
    const normalized = {
      x: axis.x / length,
      y: axis.y / length,
      z: axis.z / length,
    }

    const separated = worldSatAxisSeparates(
      normalized,
      aabbMinX,
      aabbMinY,
      aabbMinZ,
      aabbMaxX,
      aabbMaxY,
      aabbMaxZ,
      obbCenter,
      obbAxes,
      obbHalf,
      separationEpsilon
    )

    if (separated === true) {
      return null
    }

    const projection = worldSatProjectOntoAxis(
      normalized,
      aabbMinX,
      aabbMinY,
      aabbMinZ,
      aabbMaxX,
      aabbMaxY,
      aabbMaxZ,
      obbCenter,
      obbAxes,
      obbHalf
    )
    const overlap = projection.overlap
    if (minOverlap === null || overlap < minOverlap) {
      minOverlap = overlap
    }
  }

  return minOverlap
}

export function worldSatOrientedCubeIntersectsAabb(
  pose: WorldOrientedCubePose,
  aabbMinX: number,
  aabbMinY: number,
  aabbMinZ: number,
  aabbMaxX: number,
  aabbMaxY: number,
  aabbMaxZ: number,
  separationEpsilon = 0
): boolean {
  return (
    worldSatOrientedCubeAabbOverlapDepth(
      pose,
      aabbMinX,
      aabbMinY,
      aabbMinZ,
      aabbMaxX,
      aabbMaxY,
      aabbMaxZ,
      separationEpsilon
    ) !== null
  )
}
