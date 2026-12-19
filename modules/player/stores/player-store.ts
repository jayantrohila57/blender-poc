import { PLAYER_WORLD } from "@modules/player/player.constants"
import type {
  PlayerGroundSupportState,
  PlayerMovementState,
  PlayerOrientationQuaternion,
  PlayerPosition,
  PlayerTilePosition,
} from "@modules/player/player.types"
import { playerRestingWorldPositionForTile } from "@modules/player/utils/player-resting-world-position"
import { playerWorldToTilePosition } from "@modules/player/utils/player-tile-world-coordinates"
import { create } from "zustand"

type PlayerKinematics = {
  speedMetersPerSecond: number
  movementState: PlayerMovementState
}

const PLAYER_IDENTITY_ORIENTATION = {
  x: 0,
  y: 0,
  z: 0,
  w: 1,
} satisfies PlayerOrientationQuaternion

type PlayerStoreState = {
  tilePosition: PlayerTilePosition
  position: PlayerPosition
  orientationQuaternion: PlayerOrientationQuaternion
  isRolling: boolean
  speedMetersPerSecond: number
  movementState: PlayerMovementState
  groundSupportState: PlayerGroundSupportState
  supportTopYMeters: number | null
  verticalVelocityMetersPerSecond: number
  fallStartCenterYMeters: number | null
}

type PlayerStoreActions = {
  setPosition: (position: PlayerPosition) => void
  setTilePosition: (tilePosition: PlayerTilePosition) => void
  snapWorldPositionToTiles: () => void
  setRolling: (isRolling: boolean) => void
  commitRollEnd: (
    targetTile: PlayerTilePosition,
    orientationQuaternion: PlayerOrientationQuaternion
  ) => void
  finishPostRollSettling: () => void
  applySimulationPose: (
    position: PlayerPosition,
    orientationQuaternion: PlayerOrientationQuaternion,
    options: {
      movementState: PlayerMovementState
      speedMetersPerSecond: number
      syncTileWhenAtRest: boolean
    }
  ) => void
  applyRollFramePose: (
    position: PlayerPosition,
    orientationQuaternion: PlayerOrientationQuaternion,
    speedMetersPerSecond: number
  ) => void
  setKinematics: (kinematics: PlayerKinematics) => void
}

export type PlayerStore = PlayerStoreState & PlayerStoreActions

export const usePlayerStore = create<PlayerStore>((set) => ({
  tilePosition: { ...PLAYER_WORLD.initialTile },
  position: { ...PLAYER_WORLD.initialPosition },
  orientationQuaternion: { ...PLAYER_IDENTITY_ORIENTATION },
  isRolling: false,
  speedMetersPerSecond: 0,
  movementState: "idle",
  groundSupportState: "grounded",
  supportTopYMeters: null,
  verticalVelocityMetersPerSecond: 0,
  fallStartCenterYMeters: null,

  setRolling: (isRolling) => {
    set({ isRolling })
  },

  commitRollEnd: (targetTile, orientationQuaternion) => {
    set({
      position: playerRestingWorldPositionForTile(targetTile),
      tilePosition: { ...targetTile },
      orientationQuaternion: { ...orientationQuaternion },
      isRolling: false,
      speedMetersPerSecond: 0,
      movementState: "settling",
      groundSupportState: "landing",
      verticalVelocityMetersPerSecond: 0,
      fallStartCenterYMeters: null,
    })
  },

  finishPostRollSettling: () => {
    set({
      movementState: "idle",
      groundSupportState: "grounded",
      speedMetersPerSecond: 0,
      verticalVelocityMetersPerSecond: 0,
    })
  },

  applySimulationPose: (position, orientationQuaternion, options) => {
    set((current) => {
      const next: Partial<PlayerStoreState> = {
        position: { ...position },
        orientationQuaternion: { ...orientationQuaternion },
        movementState: options.movementState,
        speedMetersPerSecond: options.speedMetersPerSecond,
      }

      if (options.syncTileWhenAtRest) {
        const tilePosition = playerWorldToTilePosition(position)
        next.tilePosition = tilePosition
      }

      return { ...current, ...next }
    })
  },

  applyRollFramePose: (
    position,
    orientationQuaternion,
    speedMetersPerSecond
  ) => {
    set({
      position: { ...position },
      orientationQuaternion: { ...orientationQuaternion },
      speedMetersPerSecond,
      movementState: "rolling",
      isRolling: true,
    })
  },

  setTilePosition: (tilePosition) => {
    set((current) => {
      if (
        current.tilePosition.tileX === tilePosition.tileX &&
        current.tilePosition.tileZ === tilePosition.tileZ
      ) {
        return current
      }

      return {
        ...current,
        tilePosition,
        position: playerRestingWorldPositionForTile(tilePosition),
      }
    })
  },

  snapWorldPositionToTiles: () => {
    set((current) => ({
      ...current,
      position: playerRestingWorldPositionForTile(current.tilePosition),
    }))
  },

  setPosition: (position) => {
    set((current) => {
      if (
        current.position.x === position.x &&
        current.position.y === position.y &&
        current.position.z === position.z
      ) {
        return current
      }

      return { ...current, position }
    })
  },

  setKinematics: ({ speedMetersPerSecond, movementState }) => {
    set((current) => {
      if (
        current.speedMetersPerSecond === speedMetersPerSecond &&
        current.movementState === movementState
      ) {
        return current
      }

      return {
        ...current,
        speedMetersPerSecond,
        movementState,
      }
    })
  },
}))

export function playerSampleSpeedMetersPerSecond(
  position: PlayerPosition,
  previousPosition: PlayerPosition,
  deltaSeconds: number
): number {
  if (deltaSeconds <= 0) {
    return 0
  }

  const dx = position.x - previousPosition.x
  const dy = position.y - previousPosition.y
  const dz = position.z - previousPosition.z
  return Math.hypot(dx, dy, dz) / deltaSeconds
}
