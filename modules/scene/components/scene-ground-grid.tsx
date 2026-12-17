"use client"

import { SCENE_CANVAS_LAYOUT } from "@modules/scene/scene.constants"
import { WORLD_GRID_UNIT } from "@modules/world/world-grid.constants"
import { useMemo } from "react"

type SceneGroundGridProps = Readonly<{
  color: string
  sizeMeters?: number
  elevationMeters?: number
}>

function sceneBuildGroundGridLinePositions(
  sizeMeters: number,
  elevationMeters: number,
  stepMeters: number
): Float32Array {
  const half = sizeMeters / 2
  const start = Math.ceil(-half / stepMeters) * stepMeters
  const end = Math.floor(half / stepMeters) * stepMeters
  const lineCount = Math.floor((end - start) / stepMeters + 1) + 1
  const positions = new Float32Array(lineCount * 2 * 2 * 3)
  let index = 0

  for (let coordinate = start; coordinate <= end + 1e-6; coordinate += stepMeters) {
    positions[index++] = coordinate
    positions[index++] = elevationMeters
    positions[index++] = -half

    positions[index++] = coordinate
    positions[index++] = elevationMeters
    positions[index++] = half

    positions[index++] = -half
    positions[index++] = elevationMeters
    positions[index++] = coordinate

    positions[index++] = half
    positions[index++] = elevationMeters
    positions[index++] = coordinate
  }

  return positions.subarray(0, index)
}

export function SceneGroundGrid({
  color,
  sizeMeters = SCENE_CANVAS_LAYOUT.groundSizeMeters,
  elevationMeters = SCENE_CANVAS_LAYOUT.groundGridElevationMeters,
}: SceneGroundGridProps) {
  const stepMeters = WORLD_GRID_UNIT.tileSizeMeters

  const linePositions = useMemo(
    () =>
      sceneBuildGroundGridLinePositions(
        sizeMeters,
        elevationMeters,
        stepMeters
      ),
    [elevationMeters, sizeMeters, stepMeters]
  )

  if (color === "transparent") {
    return null
  }

  return (
    <lineSegments renderOrder={1}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[linePositions, 3]}
          count={linePositions.length / 3}
        />
      </bufferGeometry>
      <lineBasicMaterial color={color} linewidth={1} />
    </lineSegments>
  )
}

/** @deprecated Use `SceneGroundGrid` */
export const GroundGrid = SceneGroundGrid