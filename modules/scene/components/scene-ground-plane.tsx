"use client"

import { SCENE_CANVAS_LAYOUT } from "@modules/scene/scene.constants"
import type { MeshLambertMaterial } from "@workspace/three"
import { useEffect, useRef } from "react"

type SceneGroundPlaneProps = Readonly<{
  color: string
}>

export function SceneGroundPlane({ color }: SceneGroundPlaneProps) {
  const materialRef = useRef<MeshLambertMaterial>(null)
  const size = SCENE_CANVAS_LAYOUT.groundSizeMeters

  useEffect(() => {
    if (!materialRef.current || color === "transparent") {
      return
    }

    materialRef.current.color.setStyle(color)
  }, [color])

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={0}>
      <planeGeometry args={[size, size]} />
      <meshLambertMaterial
        ref={materialRef}
        color={color}
        polygonOffset
        polygonOffsetFactor={1}
        polygonOffsetUnits={1}
      />
    </mesh>
  )
}
