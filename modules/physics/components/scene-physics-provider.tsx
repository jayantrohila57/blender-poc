"use client"

import { PHYSICS_WORLD } from "@modules/physics/physics.constants"
import { Physics } from "@workspace/three"
import type { ReactNode } from "react"

type ScenePhysicsProviderProps = Readonly<{
  children: ReactNode
}>

export function ScenePhysicsProvider({ children }: ScenePhysicsProviderProps) {
  return (
    <Physics
      gravity={[0, -PHYSICS_WORLD.gravityMetersPerSecondSquared, 0]}
      timeStep={PHYSICS_WORLD.fixedTimestepSeconds}
      interpolate
      updatePriority={-1}
    >
      {children}
    </Physics>
  )
}
