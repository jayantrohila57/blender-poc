"use client"

import { PLAYER_WORLD } from "@modules/player"
import { usePlayerStore } from "@modules/player/stores/player-store"
import type { ReactNode } from "react"

type SceneWorldRigProps = Readonly<{
  children: ReactNode
}>

export function SceneWorldRig({ children }: SceneWorldRigProps) {
  const logicalX = usePlayerStore((state) => state.position.x)
  const logicalZ = usePlayerStore((state) => state.position.z)
  const anchor = PLAYER_WORLD.initialPosition

  return (
    <group position={[anchor.x - logicalX, 0, anchor.z - logicalZ]}>
      {children}
    </group>
  )
}
