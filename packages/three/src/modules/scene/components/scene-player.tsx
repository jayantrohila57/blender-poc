"use client"

import { SCENE_PLAYER } from "@workspace/three/modules/scene/scene.constants"
import { useEffect, useRef } from "react"
import type { MeshBasicMaterial } from "three"

type ScenePlayerProps = Readonly<{
  color: string
}>

export function ScenePlayer({ color }: ScenePlayerProps) {
  const materialRef = useRef<MeshBasicMaterial>(null)
  const size = SCENE_PLAYER.sizeMeters

  useEffect(() => {
    if (!materialRef.current || color === "transparent") {
      return
    }

    materialRef.current.color.setStyle(color)
  }, [color])

  return (
    <mesh position={SCENE_PLAYER.position} renderOrder={2}>
      <boxGeometry args={[size, size, size]} />
      <meshBasicMaterial ref={materialRef} color={color} />
    </mesh>
  )
}

/** @deprecated Use `ScenePlayer` */
export const Player = ScenePlayer
