"use client"

import { SCENE_CANVAS_LAYOUT } from "@workspace/three/modules/scene/scene.constants"
import { useEffect, useRef } from "react"
import type { MeshBasicMaterial } from "three"

type SceneGroundPlaneProps = Readonly<{
  color: string
}>

export function SceneGroundPlane({ color }: SceneGroundPlaneProps) {
  const materialRef = useRef<MeshBasicMaterial>(null)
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
      <meshBasicMaterial
        ref={materialRef}
        color={color}
        polygonOffset
        polygonOffsetFactor={1}
        polygonOffsetUnits={1}
      />
    </mesh>
  )
}
