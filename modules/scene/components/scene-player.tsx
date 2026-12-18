"use client"

import {
  PLAYER_PHYSICS,
  playerBindWorldSessionHooks,
  playerInputPreferencesLoadFromStorage,
  usePlayerCubeRoll,
  usePlayerGamepadInputListeners,
  usePlayerKeyboardInputListeners,
  usePlayerLogicalMotionSync,
  usePlayerStore,
  usePlayerTouchInputListeners,
  usePlayerWorldSessionInit,
} from "@modules/player"
import { useSceneWorldSession } from "@modules/scene/components/scene-world-rig"
import { useSceneWorldVoxelSync } from "@modules/scene/components/scene-world-voxel-sync-provider"
import { sceneDerivePlayerAvailability } from "@modules/scene/utils/scene-derive-player-availability"
import { sceneFloorCollidersReady } from "@modules/scene/utils/scene-floor-colliders-ready"
import { VOXEL_UNIT } from "@modules/voxel"
import {
  worldPeekSessionLifecycle,
  worldSubscribeSessionLifecycle,
} from "@modules/world/utils/world-session-lifecycle"
import {
  CuboidCollider,
  type MeshLambertMaterial,
  type RapierRigidBody,
  RigidBody,
} from "@workspace/three"
import { useEffect, useRef, useSyncExternalStore } from "react"

type ScenePlayerProps = Readonly<{
  color: string
}>

export function ScenePlayer({ color }: ScenePlayerProps) {
  const bodyRef = useRef<RapierRigidBody>(null)
  const materialRef = useRef<MeshLambertMaterial>(null)
  const footprintMeters = VOXEL_UNIT.cubeFootprintMeters
  const session = useSceneWorldSession()
  const syncState = useSceneWorldVoxelSync()
  const floorReady = sceneFloorCollidersReady(syncState)
  const resolvedSpawnTile = session.getSpawnState().resolvedTile
  const spawnResolved = resolvedSpawnTile !== null
  const lifecyclePhase = useSyncExternalStore(
    worldSubscribeSessionLifecycle,
    worldPeekSessionLifecycle,
    worldPeekSessionLifecycle
  ).phase
  const availability = sceneDerivePlayerAvailability({
    lifecyclePhase,
    spawnResolved,
    floorReady,
  })

  const position = usePlayerStore((state) => state.position)
  const sessionGeneration = session.getSessionGeneration()

  useEffect(() => {
    playerInputPreferencesLoadFromStorage()
  }, [])

  useEffect(() => {
    return playerBindWorldSessionHooks()
  }, [])

  usePlayerKeyboardInputListeners()
  usePlayerTouchInputListeners()
  usePlayerGamepadInputListeners()
  usePlayerCubeRoll(bodyRef)
  usePlayerLogicalMotionSync()
  usePlayerWorldSessionInit(
    bodyRef,
    session,
    floorReady,
    spawnResolved,
    availability === "ready"
  )

  useEffect(() => {
    if (!materialRef.current || color === "transparent") {
      return
    }

    materialRef.current.color.setStyle(color)
  }, [color])

  if (availability !== "ready") {
    return null
  }

  return (
    <RigidBody
      angularDamping={PLAYER_PHYSICS.angularDamping}
      colliders={false}
      key={`player-session-${sessionGeneration}`}
      linearDamping={PLAYER_PHYSICS.linearDamping}
      mass={PLAYER_PHYSICS.massKilograms}
      position={[position.x, position.y, position.z]}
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
