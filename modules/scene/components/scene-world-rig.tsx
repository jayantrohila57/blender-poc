"use client"

import type { ReactNode } from "react"

type SceneWorldRigProps = Readonly<{
  children: ReactNode
}>

/** Playfield and physics stay in world space; the camera follows the player. */
export function SceneWorldRig({ children }: SceneWorldRigProps) {
  return <>{children}</>
}
