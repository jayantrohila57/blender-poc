import { PLAYER_WORLD } from "@modules/player/player.constants"
import type {
  PlayerMovementState,
  PlayerPosition,
  PlayerTilePosition,
} from "@modules/player/player.types"
import { playerResolveMovementState } from "@modules/player/utils/player-resolve-movement-state"
import {
  playerTileToWorldPosition,
  playerWorldToTilePosition,
} from "@modules/player/utils/player-tile-world-coordinates"
import { create } from "zustand"

type PlayerKinematics = {
  speedMetersPerSecond: number
  movementState: PlayerMovementState
}

type PlayerStoreState = {
  tilePosition: PlayerTilePosition
  position: PlayerPosition
  isRolling: boolean
  speedMetersPerSecond: number
  movementState: PlayerMovementState
}

type PlayerStoreActions = {
  setPosition: (position: PlayerPosition) => void
  setTilePosition: (tilePosition: PlayerTilePosition) => void
  snapWorldPositionToTiles: () => void
  setRolling: (isRolling: boolean) => void
  commitRollEnd: (position: PlayerPosition) => void
  setKinematics: (kinematics: PlayerKinematics) => void
}

export type PlayerStore = PlayerStoreState & PlayerStoreActions

export const usePlayerStore = create<PlayerStore>((set) => ({
  tilePosition: { ...PLAYER_WORLD.initialTile },
  position: { ...PLAYER_WORLD.initialPosition },
  isRolling: false,
  speedMetersPerSecond: 0,
  movementState: "idle",

  setRolling: (isRolling) => {
    set({ isRolling })
  },

  commitRollEnd: (position) => {
    const tilePosition = playerWorldToTilePosition(position)
    set({
      position: playerTileToWorldPosition(tilePosition),
      tilePosition,
      isRolling: false,
      speedMetersPerSecond: 0,
      movementState: "idle",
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
        position: playerTileToWorldPosition(tilePosition),
      }
    })
  },

  snapWorldPositionToTiles: () => {
    set((current) => ({
      ...current,
      position: playerTileToWorldPosition(current.tilePosition),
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

export function playerSampleKinematics(
  position: PlayerPosition,
  previousPosition: PlayerPosition,
  deltaSeconds: number
): PlayerKinematics {
  if (deltaSeconds <= 0) {
    return {
      speedMetersPerSecond: 0,
      movementState: playerResolveMovementState(0),
    }
  }

  const dx = position.x - previousPosition.x
  const dy = position.y - previousPosition.y
  const dz = position.z - previousPosition.z
  const distanceMeters = Math.hypot(dx, dy, dz)
  const speedMetersPerSecond = distanceMeters / deltaSeconds

  return {
    speedMetersPerSecond,
    movementState: playerResolveMovementState(speedMetersPerSecond),
  }
}
