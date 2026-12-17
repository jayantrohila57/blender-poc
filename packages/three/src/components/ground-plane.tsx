"use client"

import { useEffect, useRef } from "react"
import type { MeshBasicMaterial } from "three"

type GroundPlaneProps = {
  color: string
}

export function GroundPlane({ color }: GroundPlaneProps) {
  const materialRef = useRef<MeshBasicMaterial>(null)

  useEffect(() => {
    materialRef.current?.color.set(color)
  }, [color])

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[100, 100]} />
      <meshBasicMaterial ref={materialRef} color={color} />
    </mesh>
  )
}
