"use client"

import type { PlayerPosition } from "@modules/player/player.types"
import {
  playerSampleKinematics,
  usePlayerStore,
} from "@modules/player/stores/player-store"
import { useFrame } from "@workspace/three"
import { useRef } from "react"

export function usePlayerLogicalMotionSync(): void {
  const setKinematics = usePlayerStore((state) => state.setKinematics)
  const lastPositionRef = useRef<PlayerPosition>({
    ...usePlayerStore.getState().position,
  })
  const lastSampleTimeRef = useRef<number | null>(null)

  useFrame((frameState) => {
    const position = usePlayerStore.getState().position
    const elapsedSeconds = frameState.clock.elapsedTime

    if (lastSampleTimeRef.current === null) {
      lastPositionRef.current = { ...position }
      lastSampleTimeRef.current = elapsedSeconds
      return
    }

    const deltaSeconds = elapsedSeconds - lastSampleTimeRef.current
    const kinematics = playerSampleKinematics(
      position,
      lastPositionRef.current,
      deltaSeconds
    )

    setKinematics(kinematics)

    lastPositionRef.current = { ...position }
    lastSampleTimeRef.current = elapsedSeconds
  })
}
