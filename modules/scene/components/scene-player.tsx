"use client"

import {
  usePlayerCubeRoll,
  usePlayerKeyboardInputListeners,
  usePlayerLogicalMotionSync,
} from "@modules/player"
import { WORLD_GRID_UNIT } from "@modules/world/world-grid.constants"
import type { Mesh, MeshBasicMaterial } from "@workspace/three"
import { useEffect, useRef } from "react"

type ScenePlayerProps = Readonly<{
  color: string
}>

export function ScenePlayer({ color }: ScenePlayerProps) {
  const meshRef = useRef<Mesh>(null)
  const materialRef = useRef<MeshBasicMaterial>(null)
  const footprintMeters = WORLD_GRID_UNIT.cubeFootprintMeters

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
    <mesh ref={meshRef} renderOrder={2}>
      <boxGeometry args={[footprintMeters, footprintMeters, footprintMeters]} />
      <meshBasicMaterial ref={materialRef} color={color} />
    </mesh>
  )
}

/** @deprecated Use `ScenePlayer` */
export const Player = ScenePlayer
