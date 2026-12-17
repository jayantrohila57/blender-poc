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
  const anchorRef = useRef(PLAYER_WORLD.initialPosition)
  const accumulatedQuaternionRef = useRef(new Quaternion())
  const rollAngleRef = useRef(0)
  const isRollingRef = useRef(false)
  const activeCardinalRef = useRef<PlayerInputDirection | null>(null)
  const queuedCardinalRef = useRef<PlayerInputDirection | null>(null)
  const rollMoveWorldRef = useRef(new Vector3())
  const rollStartLogicalRef = useRef({
    ...usePlayerStore.getState().position,
  })

  const halfSize = PLAYER_WORLD.sizeMeters / 2
  const rollDurationSeconds =
    PLAYER_WORLD.sizeMeters / PLAYER_WORLD.moveSpeedMetersPerSecond
  const rollAngularSpeed = HALF_PI / rollDurationSeconds

  function applyRestPose(mesh: Mesh): void {
    const anchor = anchorRef.current
    mesh.position.set(anchor.x, anchor.y, anchor.z)
    mesh.quaternion.copy(accumulatedQuaternionRef.current)
  }

  function beginRoll(cardinal: PlayerInputDirection): void {
    const planarInput = playerCardinalToPlanarInput(cardinal)
    rollMoveWorldRef.current.copy(
      playerPlanarInputToWorldDirection(planarInput, camera)
    )
    rollStartLogicalRef.current = { ...usePlayerStore.getState().position }
    rollAngleRef.current = 0
    isRollingRef.current = true
    activeCardinalRef.current = cardinal
    queuedCardinalRef.current = null
  }

  function completeRoll(mesh: Mesh): void {
    const rollAxis = new Vector3()
      .crossVectors(new Vector3(0, 1, 0), rollMoveWorldRef.current)
      .setY(0)
      .normalize()
    const finishRoll = new Quaternion().setFromAxisAngle(rollAxis, HALF_PI)
    accumulatedQuaternionRef.current.multiply(finishRoll)

    const start = rollStartLogicalRef.current
    const travel = PLAYER_WORLD.sizeMeters
    setPosition({
      x: start.x + rollMoveWorldRef.current.x * travel,
      y: start.y,
      z: start.z + rollMoveWorldRef.current.z * travel,
    })

    isRollingRef.current = false
    activeCardinalRef.current = null
    rollAngleRef.current = 0
    applyRestPose(mesh)

    const queued = queuedCardinalRef.current
    queuedCardinalRef.current = null
    if (queued) {
      beginRoll(queued)
      return
    }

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
      if (heldCardinal && heldCardinal !== activeCardinalRef.current) {
        queuedCardinalRef.current = heldCardinal
      }

      rollAngleRef.current = Math.min(
        HALF_PI,
        rollAngleRef.current + rollAngularSpeed * deltaSeconds
      )

      const progress = rollAngleRef.current / HALF_PI
      const start = rollStartLogicalRef.current
      const travel = PLAYER_WORLD.sizeMeters * progress
      const moveDir = rollMoveWorldRef.current

      setPosition({
        x: start.x + moveDir.x * travel,
        y: start.y,
        z: start.z + moveDir.z * travel,
      })

      const transform = playerComputeCubeRollTransform({
        anchor: anchorRef.current,
        accumulatedQuaternion: accumulatedQuaternionRef.current,
        halfSizeMeters: halfSize,
        moveWorld: moveDir,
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
