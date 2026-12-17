"use client"

import { usePlayerLogicalMotionSync } from "@modules/player"
import { usePlayerStore } from "@modules/player/stores/player-store"
import { SCENE_PLAYER } from "@modules/scene/scene.constants"
import type { MeshBasicMaterial } from "@workspace/three"
import { useEffect, useRef } from "react"

type ScenePlayerProps = Readonly<{
  color: string
}>

export function ScenePlayer({ color }: ScenePlayerProps) {
  const materialRef = useRef<MeshBasicMaterial>(null)
  const position = usePlayerStore((state) => state.position)
  const size = SCENE_PLAYER.sizeMeters

  usePlayerLogicalMotionSync()

  useEffect(() => {
    if (!materialRef.current || color === "transparent") {
      return
    }

    materialRef.current.color.setStyle(color)
  }, [color])

  return (
    <mesh position={[position.x, position.y, position.z]} renderOrder={2}>
      <boxGeometry args={[size, size, size]} />
      <meshBasicMaterial ref={materialRef} color={color} />
    </mesh>
  )
}

/** @deprecated Use `ScenePlayer` */
export const Player = ScenePlayer
