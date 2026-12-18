"use client"

import {
  PLAYER_PHYSICS,
  PLAYER_WORLD,
  usePlayerCubeRoll,
  usePlayerKeyboardInputListeners,
  usePlayerLogicalMotionSync,
} from "@modules/player"
import { SCENE_CANVAS_ROOT_ID } from "@modules/scene/scene.constants"
import { VOXEL_UNIT } from "@modules/voxel"
import {
  CuboidCollider,
  type MeshLambertMaterial,
  type RapierRigidBody,
  RigidBody,
} from "@workspace/three"
import { useEffect, useRef } from "react"

type ScenePlayerProps = Readonly<{
  color: string
}>

export function ScenePlayer({ color }: ScenePlayerProps) {
  const bodyRef = useRef<RapierRigidBody>(null)
  const materialRef = useRef<MeshLambertMaterial>(null)
  const footprintMeters = VOXEL_UNIT.cubeFootprintMeters
  usePlayerKeyboardInputListeners()
  usePlayerCubeRoll(bodyRef)
  usePlayerLogicalMotionSync()

  useEffect(() => {
    const canvasRoot = document.getElementById(SCENE_CANVAS_ROOT_ID)
    canvasRoot?.setAttribute("data-test-player-ready", "true")
    return () => {
      canvasRoot?.removeAttribute("data-test-player-ready")
    }
  }, [])

  useEffect(() => {
    if (!materialRef.current || color === "transparent") {
      return
    }

    materialRef.current.color.setStyle(color)
  }, [color])

  return (
    <RigidBody
      angularDamping={PLAYER_PHYSICS.angularDamping}
      colliders={false}
      linearDamping={PLAYER_PHYSICS.linearDamping}
      mass={PLAYER_PHYSICS.massKilograms}
      position={[
        PLAYER_WORLD.initialPosition.x,
        PLAYER_WORLD.initialPosition.y,
        PLAYER_WORLD.initialPosition.z,
      ]}
      ref={bodyRef}
      type="dynamic"
    >
      <CuboidCollider
        args={[...PLAYER_PHYSICS.cuboidHalfExtentsMeters]}
        friction={PLAYER_PHYSICS.friction}
        restitution={PLAYER_PHYSICS.restitution}
      />
      <mesh renderOrder={2}>
        <boxGeometry
          args={[footprintMeters, footprintMeters, footprintMeters]}
        />
        <meshLambertMaterial ref={materialRef} color={color} />
      </mesh>
    </RigidBody>
  )
}

/** @deprecated Use `ScenePlayer` */
export const Player = ScenePlayer