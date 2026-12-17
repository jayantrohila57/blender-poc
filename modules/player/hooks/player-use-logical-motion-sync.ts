"use client"

import { PLAYER_WORLD } from "@modules/player/player.constants"
import { usePlayerStore } from "@modules/player/stores/player-store"
import { useFrame } from "@workspace/three"

export function usePlayerLogicalMotionSync(): void {
  const setKinematics = usePlayerStore((state) => state.setKinematics)

  useFrame(() => {
    const { isRolling } = usePlayerStore.getState()

    if (!isRolling) {
      setKinematics({
        speedMetersPerSecond: 0,
        movementState: "idle",
      })
      return
    }

    setKinematics({
      speedMetersPerSecond: PLAYER_WORLD.moveSpeedMetersPerSecond,
      movementState: "moving",
    })
  })
}
