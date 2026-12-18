"use client"

import { SceneWorldVoxelSyncProvider } from "@modules/scene/components/scene-world-voxel-sync-provider"
import { playerBindE2eTestApi } from "@modules/player/utils/player-e2e-test-api"
import {
  type WorldGameSession,
  worldAttachGameSession,
  worldBindE2eTestApi,
  worldDetachGameSession,
  worldPeekGameSession,
  worldSubscribeActiveGameSession,
} from "@modules/world"
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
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
  const [session, setSession] = useState<WorldGameSession | null>(null)

  useEffect(() => {
    const attached = worldAttachGameSession()
    setSession(attached)
    const unbindE2e = worldBindE2eTestApi(attached)
    const unbindPlayerE2e = playerBindE2eTestApi(attached)
    const unbindActiveSession = worldSubscribeActiveGameSession((next) => {
      if (next) {
        setSession(next)
      }
    })

    return () => {
      unbindActiveSession()
      unbindE2e?.()
      unbindPlayerE2e()
      worldDetachGameSession()
      setSession(worldPeekGameSession())
    }
  }, [])

  if (!session) {
    return null
  }

  return (
    <SceneWorldSessionContext.Provider value={session}>
      <SceneWorldVoxelSyncProvider session={session}>
        {children}
      </SceneWorldVoxelSyncProvider>
    </SceneWorldSessionContext.Provider>
  )
}