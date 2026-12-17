"use client"

import { PLAYER_WORLD } from "@modules/player/player.constants"
import { usePlayerStore } from "@modules/player/stores/player-store"
import { playerCardinalToPlanarInput } from "@modules/player/utils/player-cardinal-to-planar-input"
import { playerComputeCameraPlanarAxes } from "@modules/player/utils/player-compute-camera-planar-axes"
import { playerComputeCubeRollTransform } from "@modules/player/utils/player-compute-cube-roll-transform"
import {
  type PlayerInputDirection,
  playerKeyboardInputCardinalDirection,
} from "@modules/player/utils/player-keyboard-input"
import { playerResolveGridRollStep } from "@modules/player/utils/player-resolve-grid-roll-step"
import { playerLerpWorldBetweenTiles } from "@modules/player/utils/player-tile-world-coordinates"
import type { Camera, Mesh } from "@workspace/three"
import { Quaternion, useFrame, useThree, Vector3 } from "@workspace/three"
import type { RefObject } from "react"
import { useRef } from "react"

const HALF_PI = Math.PI / 2
const moveWorld = new Vector3()
const planarAxes = {
  forward: new Vector3(),
  right: new Vector3(),
}

function playerPlanarInputToWorldDirection(
  input: { x: number; z: number },
  camera: Camera
): Vector3 {
  playerComputeCameraPlanarAxes(camera, planarAxes)

  return moveWorld
    .copy(planarAxes.forward)
    .multiplyScalar(input.z)
    .addScaledVector(planarAxes.right, -input.x)
    .setY(0)
    .normalize()
}

export function usePlayerCubeRoll(meshRef: RefObject<Mesh | null>): void {
  const camera = useThree((state) => state.camera)
  const setPosition = usePlayerStore((state) => state.setPosition)
  const setTilePosition = usePlayerStore((state) => state.setTilePosition)
  const anchorRef = useRef(PLAYER_WORLD.initialPosition)
  const accumulatedQuaternionRef = useRef(new Quaternion())
  const rollAngleRef = useRef(0)
  const isRollingRef = useRef(false)
  const rollMoveWorldRef = useRef(new Vector3())
  const rollStartTileRef = useRef({
    ...usePlayerStore.getState().tilePosition,
  })
  const rollEndTileRef = useRef({
    ...usePlayerStore.getState().tilePosition,
  })

  const halfSize = PLAYER_WORLD.cubeHalfExtentMeters
  const rollDistance = PLAYER_WORLD.rollDistanceMeters
  const rollDurationSeconds =
    rollDistance / PLAYER_WORLD.moveSpeedMetersPerSecond
  const rollAngularSpeed = HALF_PI / rollDurationSeconds

  function applyRestPose(mesh: Mesh): void {
    const anchor = anchorRef.current
    mesh.position.set(anchor.x, anchor.y, anchor.z)
    mesh.quaternion.copy(accumulatedQuaternionRef.current)
  }

  function beginRoll(cardinal: PlayerInputDirection): void {
    const planarInput = playerCardinalToPlanarInput(cardinal)
    const cameraRelative = playerPlanarInputToWorldDirection(
      planarInput,
      camera
    )
    const gridStep = playerResolveGridRollStep(cameraRelative)

    rollMoveWorldRef.current.copy(gridStep.direction)
    rollStartTileRef.current = { ...usePlayerStore.getState().tilePosition }
    rollEndTileRef.current = {
      tileX: rollStartTileRef.current.tileX + gridStep.tileDeltaX,
      tileZ: rollStartTileRef.current.tileZ + gridStep.tileDeltaZ,
    }
    rollAngleRef.current = 0
    isRollingRef.current = true
  }

  function completeRoll(mesh: Mesh): void {
    const rollAxis = new Vector3()
      .crossVectors(new Vector3(0, 1, 0), rollMoveWorldRef.current)
      .setY(0)
      .normalize()
    const finishRoll = new Quaternion().setFromAxisAngle(rollAxis, HALF_PI)
    accumulatedQuaternionRef.current.multiply(finishRoll)

    setTilePosition({ ...rollEndTileRef.current })

    isRollingRef.current = false
    rollAngleRef.current = 0
    applyRestPose(mesh)

    const held = playerKeyboardInputCardinalDirection()
    if (held) {
      beginRoll(held)
    }
  }

  useFrame((_state, deltaSeconds) => {
    const mesh = meshRef.current
    if (!mesh) {
      return
    }

    const heldCardinal = playerKeyboardInputCardinalDirection()

    if (isRollingRef.current) {
      rollAngleRef.current = Math.min(
        HALF_PI,
        rollAngleRef.current + rollAngularSpeed * deltaSeconds
      )

      const progress = rollAngleRef.current / HALF_PI
      setPosition(
        playerLerpWorldBetweenTiles(
          rollStartTileRef.current,
          rollEndTileRef.current,
          progress
        )
      )

      const transform = playerComputeCubeRollTransform({
        anchor: anchorRef.current,
        accumulatedQuaternion: accumulatedQuaternionRef.current,
        halfSizeMeters: halfSize,
        moveWorld: rollMoveWorldRef.current,
        rollAngleRadians: rollAngleRef.current,
      })
      mesh.position.copy(transform.position)
      mesh.quaternion.copy(transform.quaternion)

      if (rollAngleRef.current >= HALF_PI - 1e-5) {
        completeRoll(mesh)
      }

      return
    }

    applyRestPose(mesh)

    if (heldCardinal) {
      beginRoll(heldCardinal)
    }
  })
}
