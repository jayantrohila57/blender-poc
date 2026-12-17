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
import { playerLerpWorldPosition } from "@modules/player/utils/player-tile-world-coordinates"
import { worldCanApplyTileDelta } from "@modules/world/utils/world-derive-playable-tile-bounds"
import { WORLD_GRID_UNIT } from "@modules/world/world-grid.constants"
import type { Mesh } from "@workspace/three"
import { Quaternion, useFrame, Vector3 } from "@workspace/three"
import type { RefObject } from "react"
import { useRef } from "react"

const HALF_PI = Math.PI / 2
const moveWorld = new Vector3()
const identityQuaternion = new Quaternion()

function playerCanRollCardinal(direction: PlayerInputDirection): boolean {
  const tile = usePlayerStore.getState().tilePosition
  const delta = playerIsometricCardinalToTileDelta(direction)
  return worldCanApplyTileDelta(tile, delta)
}

export function usePlayerCubeRoll(meshRef: RefObject<Mesh | null>): void {
  const setPosition = usePlayerStore((state) => state.setPosition)
  const setRolling = usePlayerStore((state) => state.setRolling)
  const commitRollEnd = usePlayerStore((state) => state.commitRollEnd)
  const rollAnchorRef = useRef({ ...usePlayerStore.getState().position })
  const rollAngleRef = useRef(0)
  const isRollingRef = useRef(false)
  const rollStartWorldRef = useRef<PlayerPosition>({
    ...usePlayerStore.getState().position,
  })
  const rollEndWorldRef = useRef<PlayerPosition>({
    ...usePlayerStore.getState().position,
  })

  const halfSize = PLAYER_WORLD.cubeHalfExtentMeters
  const tileStep = WORLD_GRID_UNIT.tileSizeMeters
  const rollDurationSeconds = tileStep / PLAYER_WORLD.moveSpeedMetersPerSecond
  const rollAngularSpeed = HALF_PI / rollDurationSeconds

  function applyRestPose(mesh: Mesh): void {
    const { x, y, z } = usePlayerStore.getState().position
    mesh.position.set(x, y, z)
    mesh.quaternion.identity()
  }

  function beginRoll(cardinal: PlayerInputDirection): void {
    const tileDelta = playerIsometricCardinalToTileDelta(cardinal)
    const worldDir = playerTileDeltaToWorldDirection(tileDelta)
    moveWorld.set(worldDir.x, 0, worldDir.z)

    rollStartWorldRef.current = { ...usePlayerStore.getState().position }
    rollAnchorRef.current = { ...rollStartWorldRef.current }
    rollEndWorldRef.current = {
      x: rollStartWorldRef.current.x + worldDir.x * tileStep,
      y: rollStartWorldRef.current.y,
      z: rollStartWorldRef.current.z + worldDir.z * tileStep,
    }
    rollAngleRef.current = 0
    isRollingRef.current = true
    setRolling(true)
  }

  function completeRoll(mesh: Mesh): void {
    commitRollEnd({ ...rollEndWorldRef.current })

    isRollingRef.current = false
    rollAngleRef.current = 0
    applyRestPose(mesh)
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

      const progress = rollAngleRef.current / HALF_PI
      const logicalPosition = playerLerpWorldPosition(
        rollStartWorldRef.current,
        rollEndWorldRef.current,
        progress
      )
      setPosition(logicalPosition)
      mesh.position.set(logicalPosition.x, logicalPosition.y, logicalPosition.z)

      const transform = playerComputeCubeRollTransform({
        anchor: rollAnchorRef.current,
        accumulatedQuaternion: identityQuaternion,
        halfSizeMeters: halfSize,
        moveWorld,
        rollAngleRadians: rollAngleRef.current,
      })
      mesh.quaternion.copy(transform.quaternion)

      if (rollAngleRef.current >= HALF_PI - 1e-5) {
        completeRoll(mesh)
      }

      return
    }

    applyRestPose(mesh)

    const queuedRoll = playerKeyboardInputTakeQueuedRollIf(
      playerCanRollCardinal
    )
    if (queuedRoll) {
      beginRoll(queuedRoll)
    }
  })
}
