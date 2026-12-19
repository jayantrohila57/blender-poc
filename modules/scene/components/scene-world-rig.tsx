"use client"

import { gameplayRegisterWorldHooks } from "@modules/gameplay"
import { SceneWorldVoxelSyncProvider } from "@modules/scene/components/scene-world-voxel-sync-provider"
import {
  type WorldGameSession,
  worldAttachGameSession,
  worldDetachGameSession,
  worldPeekGameSession,
  worldSubscribeActiveGameSession,
} from "@modules/world"
import {
  createContext,
  lazy,
  type ReactNode,
  Suspense,
  useContext,
  useEffect,
  useState,
} from "react"

const SceneMetricsObserver = lazy(() =>
  import("@modules/scene/hooks/scene-use-metrics").then((module) => ({
    default: module.SceneMetricsObserver,
  }))
)

const SceneGameplayObserver = lazy(() =>
  import("@modules/scene/components/scene-gameplay-observer").then(
    (module) => ({
      default: module.SceneGameplayObserver,
    })
  )
)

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
    return gameplayRegisterWorldHooks()
  }, [])

  useEffect(() => {
    const attached = worldAttachGameSession()
    setSession(attached)
    const unbindActiveSession = worldSubscribeActiveGameSession((next) => {
      if (next) {
        setSession(next)
      }
    })

    return () => {
      unbindActiveSession()
      worldDetachGameSession()
      setSession(worldPeekGameSession())
    }
  }, [])

  if (!session) {
    return null
  }

  return (
    <SceneWorldSessionContext.Provider value={session}>
      <SceneWorldVoxelSyncProvider
        key={session.getSessionGeneration()}
        session={session}
      >
        {children}
        <Suspense fallback={null}>
          <SceneGameplayObserver session={session} />
          <SceneMetricsObserver session={session} />
        </Suspense>
      </SceneWorldVoxelSyncProvider>
    </SceneWorldSessionContext.Provider>
  )
}
