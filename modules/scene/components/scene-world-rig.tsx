"use client"

import { usePlayerStore } from "@modules/player/stores/player-store"
import { SCENE_PLAYER } from "@modules/scene/scene.constants"
import type { ReactNode } from "react"

type SceneWorldRigProps = Readonly<{
  children: ReactNode
}>

export function SceneWorldRig({ children }: SceneWorldRigProps) {
  const logicalX = usePlayerStore((state) => state.position.x)
  const logicalZ = usePlayerStore((state) => state.position.z)
  const [focusX, , focusZ] = SCENE_PLAYER.position

  return (
    <group position={[focusX - logicalX, 0, focusZ - logicalZ]}>
      {children}
    </group>
  )
}
