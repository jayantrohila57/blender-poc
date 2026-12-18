"use client"

import {
  PLAYER_PHYSICS,
  PLAYER_WORLD,
  playerInputPreferencesLoadFromStorage,
  usePlayerCubeRoll,
  usePlayerGamepadInputListeners,
  usePlayerKeyboardInputListeners,
  usePlayerLogicalMotionSync,
  usePlayerSpawnGroundSnap,
  usePlayerStore,
  usePlayerTouchInputListeners,
} from "@modules/player"
import { useSceneWorldVoxelSync } from "@modules/scene/components/scene-world-voxel-sync-provider"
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
  useEffect(() => {
    playerInputPreferencesLoadFromStorage()
  }, [])

  usePlayerKeyboardInputListeners()
  usePlayerTouchInputListeners()
  usePlayerGamepadInputListeners()
  usePlayerCubeRoll(bodyRef)
  usePlayerLogicalMotionSync()
  const { colliderCount, hasVoxelFloor } = useSceneWorldVoxelSync()
  usePlayerSpawnGroundSnap(bodyRef, hasVoxelFloor && colliderCount > 0)
  const movementState = usePlayerStore((state) => state.movementState)
  const tilePosition = usePlayerStore((state) => state.tilePosition)

  useEffect(() => {
    const canvasRoot = document.getElementById(SCENE_CANVAS_ROOT_ID)
    if (!canvasRoot) {
      return
    }

    canvasRoot.setAttribute("data-test-player-ready", "true")
    canvasRoot.setAttribute("data-test-tile-x", String(tilePosition.tileX))
    canvasRoot.setAttribute("data-test-tile-z", String(tilePosition.tileZ))
    canvasRoot.setAttribute("data-test-movement-state", movementState)

    return () => {
      canvasRoot.removeAttribute("data-test-player-ready")
      canvasRoot.removeAttribute("data-test-tile-x")
      canvasRoot.removeAttribute("data-test-tile-z")
      canvasRoot.removeAttribute("data-test-movement-state")
    }
  }, [movementState, tilePosition])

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
      type="kinematicPosition"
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
