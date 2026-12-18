"use client"

import {
  usePlayerCubeRoll,
  usePlayerKeyboardInputListeners,
  usePlayerLogicalMotionSync,
} from "@modules/player"
import { VOXEL_UNIT } from "@modules/voxel"
import type { Mesh, MeshLambertMaterial } from "@workspace/three"
import { useEffect, useRef } from "react"

type ScenePlayerProps = Readonly<{
  color: string
}>

export function ScenePlayer({ color }: ScenePlayerProps) {
  const meshRef = useRef<Mesh>(null)
  const materialRef = useRef<MeshLambertMaterial>(null)
  const footprintMeters = VOXEL_UNIT.cubeFootprintMeters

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
      <meshLambertMaterial ref={materialRef} color={color} />
    </mesh>
  )
}

/** @deprecated Use `ScenePlayer` */
export const Player = ScenePlayer