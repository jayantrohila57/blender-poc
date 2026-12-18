"use client"

import type { WorldGameSession } from "@modules/world"
import { worldAttachGameSession, worldDetachGameSession } from "@modules/world"
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
} from "react"

const SceneWorldSessionContext = createContext<WorldGameSession | null>(null)

export function useSceneWorldSession(): WorldGameSession {
  const session = useContext(SceneWorldSessionContext)
  if (!session) {
    throw new Error("SceneWorldRig session is unavailable")
  }
  return session
}

type SceneWorldRigProps = Readonly<{
  children: ReactNode
}>

/** Playfield and physics stay in world space; the camera follows the player. */
export function SceneWorldRig({ children }: SceneWorldRigProps) {
  const sessionRef = useRef<WorldGameSession | null>(null)

  if (!sessionRef.current) {
    sessionRef.current = worldAttachGameSession()
  }

  useEffect(() => {
    return () => {
      worldDetachGameSession()
      sessionRef.current = null
    }
  }, [])

  return (
    <SceneWorldSessionContext.Provider value={sessionRef.current}>
      {children}
    </SceneWorldSessionContext.Provider>
  )
}