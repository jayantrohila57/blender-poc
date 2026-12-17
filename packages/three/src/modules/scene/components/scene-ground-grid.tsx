"use client"

import { Grid } from "@react-three/drei"
import { SCENE_CANVAS_LAYOUT } from "@workspace/three/modules/scene/scene.constants"
import { useEffect, useRef } from "react"
import type { Mesh } from "three"

type SceneGroundGridProps = Readonly<{
  color: string
  sizeMeters?: number
  cellSizeMeters?: number
  elevationMeters?: number
}>

export function SceneGroundGrid({
  color,
  sizeMeters = SCENE_CANVAS_LAYOUT.groundSizeMeters,
  cellSizeMeters = SCENE_CANVAS_LAYOUT.groundGridCellSizeMeters,
  elevationMeters = SCENE_CANVAS_LAYOUT.groundGridElevationMeters,
}: SceneGroundGridProps) {
  const meshRef = useRef<Mesh>(null)

  useEffect(() => {
    if (color === "transparent") {
      return
    }

    const material = meshRef.current?.material
    if (!material || !("uniforms" in material)) {
      return
    }

    const uniforms = material.uniforms as {
      cellColor: { value: { set: (value: string) => void } }
      sectionColor: { value: { set: (value: string) => void } }
    }

    uniforms.cellColor.value.set(color)
    uniforms.sectionColor.value.set(color)
  }, [color])

  return (
    <Grid
      ref={meshRef}
      args={[sizeMeters, sizeMeters]}
      position={[0, elevationMeters, 0]}
      cellSize={cellSizeMeters}
      cellThickness={1.25}
      sectionSize={sizeMeters}
      sectionThickness={1}
      cellColor={color}
      sectionColor={color}
      infiniteGrid={false}
      fadeDistance={sizeMeters * 4}
      fadeStrength={0}
      renderOrder={1}
    />
  )
}

/** @deprecated Use `SceneGroundGrid` */
export const GroundGrid = SceneGroundGrid
