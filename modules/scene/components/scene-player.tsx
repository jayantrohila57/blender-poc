"use client"

import {
  usePlayerCubeRoll,
  usePlayerKeyboardInputListeners,
  usePlayerLogicalMotionSync,
} from "@modules/player"
import { PLAYER_WORLD } from "@modules/player/player.constants"
import { SCENE_PLAYER } from "@modules/scene/scene.constants"
import type { Mesh, MeshBasicMaterial } from "@workspace/three"
import { useEffect, useRef } from "react"

type ScenePlayerProps = Readonly<{
  color: string
}>

export function ScenePlayer({ color }: ScenePlayerProps) {
  const meshRef = useRef<Mesh>(null)
  const materialRef = useRef<MeshBasicMaterial>(null)
  const size = SCENE_PLAYER.sizeMeters
  const anchor = PLAYER_WORLD.initialPosition

  usePlayerKeyboardInputListeners()
  usePlayerCubeRoll(meshRef)
  usePlayerLogicalMotionSync()

  useEffect(() => {
    if (!materialRef.current || color === "transparent") {
      return
    }

    materialRef.current.color.setStyle(color)
  }, [color])

  return (
    <mesh
      position={[anchor.x, anchor.y, anchor.z]}
      ref={meshRef}
      renderOrder={2}
    >
      <boxGeometry args={[size, size, size]} />
      <meshBasicMaterial ref={materialRef} color={color} />
    </mesh>
  )
}

/** @deprecated Use `ScenePlayer` */
export const Player = ScenePlayer
