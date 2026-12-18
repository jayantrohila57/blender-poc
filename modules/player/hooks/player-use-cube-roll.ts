"use client"

import { PLAYER_WORLD } from "@modules/player/player.constants"
import type { PlayerPosition } from "@modules/player/player.types"
import { usePlayerStore } from "@modules/player/stores/player-store"
import { playerComputeCubeRollTransform } from "@modules/player/utils/player-compute-cube-roll-transform"
import {
  playerIsometricCardinalToTileDelta,
  playerTileDeltaToWorldDirection,
} from "@modules/player/utils/player-isometric-cardinal-to-tile-delta"
import type { PlayerInputDirection } from "@modules/player/utils/player-keyboard-input"
import { playerKeyboardInputTakeQueuedRollIf } from "@modules/player/utils/player-keyboard-input"
import { VOXEL_CUBE_BODY, VOXEL_UNIT } from "@modules/voxel"
import { worldCanApplyTileDelta } from "@modules/world/utils/world-derive-playable-tile-bounds"
import type { Mesh } from "@workspace/three"
import { Quaternion, useFrame, Vector3 } from "@workspace/three"
import type { RefObject } from "react"
import { useRef } from "react"

const HALF_PI = Math.PI / 2
const moveWorld = new Vector3()
const orientationScratch = new Quaternion()

function playerCanRollCardinal(direction: PlayerInputDirection): boolean {
  const tile = usePlayerStore.getState().tilePosition
  const delta = playerIsometricCardinalToTileDelta(direction)
  return worldCanApplyTileDelta(tile, delta)
}

function playerOrientationFromStore() {
  const { x, y, z, w } = usePlayerStore.getState().orientationQuaternion
  orientationScratch.set(x, y, z, w)
  return orientationScratch
}

export function usePlayerCubeRoll(meshRef: RefObject<Mesh | null>): void {
  const setPosition = usePlayerStore((state) => state.setPosition)
  const setRolling = usePlayerStore((state) => state.setRolling)
  const commitRollEnd = usePlayerStore((state) => state.commitRollEnd)
  const rollAnchorRef = useRef({ ...usePlayerStore.getState().position })
  const rollAngleRef = useRef(0)
  const isRollingRef = useRef(false)
  const accumulatedQuaternionRef = useRef(playerOrientationFromStore().clone())
  const rollEndWorldRef = useRef<PlayerPosition>({
    ...usePlayerStore.getState().position,
  })

  const halfSize = VOXEL_CUBE_BODY.cubeHalfExtentMeters
  const tileStep = VOXEL_UNIT.tileSizeMeters
  const rollDurationSeconds = tileStep / PLAYER_WORLD.moveSpeedMetersPerSecond
  const rollAngularSpeed = HALF_PI / rollDurationSeconds

  function applyStorePoseToMesh(mesh: Mesh): void {
    const { x, y, z } = usePlayerStore.getState().position
    mesh.position.set(x, y, z)
    mesh.quaternion.copy(accumulatedQuaternionRef.current)
  }

  function beginRoll(cardinal: PlayerInputDirection): void {
    const tileDelta = playerIsometricCardinalToTileDelta(cardinal)
    const worldDir = playerTileDeltaToWorldDirection(tileDelta)
    moveWorld.set(worldDir.x, 0, worldDir.z)

    accumulatedQuaternionRef.current.copy(playerOrientationFromStore())

    rollAnchorRef.current = { ...usePlayerStore.getState().position }
    rollAngleRef.current = 0
    isRollingRef.current = true
    setRolling(true)
  }

  function completeRoll(mesh: Mesh): void {
    const finalTransform = playerComputeCubeRollTransform({
      anchor: rollAnchorRef.current,
      accumulatedQuaternion: accumulatedQuaternionRef.current,
      halfSizeMeters: halfSize,
      moveWorld,
      rollAngleRadians: HALF_PI,
    })

    accumulatedQuaternionRef.current.copy(finalTransform.quaternion)

    rollEndWorldRef.current = {
      x: finalTransform.position.x,
      y: finalTransform.position.y,
      z: finalTransform.position.z,
    }

    commitRollEnd(
      { ...rollEndWorldRef.current },
      {
        x: finalTransform.quaternion.x,
        y: finalTransform.quaternion.y,
        z: finalTransform.quaternion.z,
        w: finalTransform.quaternion.w,
      }
    )

    isRollingRef.current = false
    rollAngleRef.current = 0
    applyStorePoseToMesh(mesh)
  }

  useFrame((_state, deltaSeconds) => {
    const mesh = meshRef.current
    if (!mesh) {
      return
    }

    if (isRollingRef.current) {
      rollAngleRef.current = Math.min(
        HALF_PI,
        rollAngleRef.current + rollAngularSpeed * deltaSeconds
      )

      const transform = playerComputeCubeRollTransform({
        anchor: rollAnchorRef.current,
        accumulatedQuaternion: accumulatedQuaternionRef.current,
        halfSizeMeters: halfSize,
        moveWorld,
        rollAngleRadians: rollAngleRef.current,
      })

      mesh.position.copy(transform.position)
      mesh.quaternion.copy(transform.quaternion)

      setPosition({
        x: transform.position.x,
        y: transform.position.y,
        z: transform.position.z,
      })

      if (rollAngleRef.current >= HALF_PI - 1e-5) {
        completeRoll(mesh)
      }

      return
    }

    applyStorePoseToMesh(mesh)

    const queuedRoll = playerKeyboardInputTakeQueuedRollIf(
      playerCanRollCardinal
    )
    if (queuedRoll) {
      beginRoll(queuedRoll)
    }
  })
}