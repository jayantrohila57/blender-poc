"use client"

import { useEnvironmentLevelBiome } from "@modules/environment"
import { useGameplayDeathSequence } from "@modules/gameplay"
import {
  PLAYER_PHYSICS,
  playerInputPreferencesLoadFromStorage,
  usePlayerGamepadInputListeners,
  usePlayerKeyboardInputListeners,
  usePlayerPhysicsSimulation,
  usePlayerStore,
  usePlayerTouchInputListeners,
} from "@modules/player"
import { ScenePlayerDeath } from "@modules/scene/components/scene-player-death"
import { ScenePlayerSummon } from "@modules/scene/components/scene-player-summon"
import { useSceneWorldSession } from "@modules/scene/components/scene-world-rig"
import { useSceneWorldVoxelSync } from "@modules/scene/components/scene-world-voxel-sync-provider"
import { useScenePickupFlash } from "@modules/scene/hooks/scene-use-pickup-flash"
import { sceneCreatePlayerSurface } from "@modules/scene/utils/scene-player-surface"
import { VOXEL_UNIT } from "@modules/voxel"
import {
  CuboidCollider,
  GreaterDepth,
  type Mesh,
  type MeshLambertMaterial,
  type RapierRigidBody,
  RigidBody,
} from "@workspace/three"
import { type RefObject, useEffect, useMemo, useRef } from "react"

type ScenePlayerProps = Readonly<{
  color: string
  playerMesh?: RefObject<Mesh | null>
}>

export function ScenePlayer({ color, playerMesh }: ScenePlayerProps) {
  const texture = useMemo(sceneCreatePlayerSurface, [])
  useEffect(() => () => texture.dispose(), [texture])
  const material = useRef<MeshLambertMaterial>(null)
  useScenePickupFlash(material, color)
  const ownMesh = useRef<Mesh>(null)
  const mesh = playerMesh ?? ownMesh
  const bodyRef = useRef<RapierRigidBody>(null)
  const footprintMeters = VOXEL_UNIT.cubeFootprintMeters
  const session = useSceneWorldSession()
  const syncState = useSceneWorldVoxelSync()
  const spawned = usePlayerStore((state) => state.motion.phase !== "respawning")
  const dying = useGameplayDeathSequence((s) => s.active !== null)
  const visible = spawned && !dying
  const underground = useEnvironmentLevelBiome((s) => s.biome === "caves")

  useEffect(() => {
    playerInputPreferencesLoadFromStorage()
  }, [])

  usePlayerKeyboardInputListeners()
  usePlayerTouchInputListeners()
  usePlayerGamepadInputListeners()
  usePlayerPhysicsSimulation(bodyRef, session, syncState.revision)

  return (
    <>
      <ScenePlayerDeath color={color} texture={texture} />
      <ScenePlayerSummon
        visible={visible}
        playerMesh={mesh}
        color={color}
        texture={texture}
      />
      <RigidBody
        canSleep={false}
        colliders={false}
        ref={bodyRef}
        type="kinematicPosition"
      >
        <CuboidCollider
          args={[...PLAYER_PHYSICS.cuboidHalfExtentsMeters]}
          friction={PLAYER_PHYSICS.friction}
          restitution={PLAYER_PHYSICS.restitution}
        />
        <mesh ref={mesh} visible={visible} renderOrder={2}>
          <boxGeometry
            args={[footprintMeters, footprintMeters, footprintMeters]}
          />
          <meshLambertMaterial
            ref={material}
            color={color}
            map={texture}
            emissiveIntensity={0}
          />
        </mesh>
        {/* Only occluded fragments pass the reversed depth test; no player-following light. */}
        {underground && visible && (
          <mesh renderOrder={6}>
            <boxGeometry
              args={[footprintMeters, footprintMeters, footprintMeters]}
            />
            <meshBasicMaterial
              color="#cbd2dc"
              transparent
              opacity={0.38}
              depthFunc={GreaterDepth}
              depthWrite={false}
            />
          </mesh>
        )}
      </RigidBody>
    </>
  )
}

/** @deprecated Use `ScenePlayer` */
export const Player = ScenePlayer
