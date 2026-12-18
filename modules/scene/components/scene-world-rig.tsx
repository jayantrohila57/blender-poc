"use client"

import { worldInitGameSession } from "@modules/world"
import { type ReactNode, useEffect } from "react"

type SceneWorldRigProps = Readonly<{
  children: ReactNode
}>

/** Playfield and physics stay in world space; the camera follows the player. */
export function SceneWorldRig({ children }: SceneWorldRigProps) {
  useEffect(() => {
    worldInitGameSession()
  }, [])

  return <>{children}</>
}