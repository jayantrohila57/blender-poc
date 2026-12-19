"use client"

import {
  type SceneWorldVoxelSyncState,
  sceneBuildWorldVoxelSyncState,
} from "@modules/scene/utils/scene-build-world-voxel-sync-state"
import { sceneSubscribeWorldVoxelSyncState } from "@modules/scene/utils/scene-subscribe-world-voxel-sync-state"
import type { WorldGameSession } from "@modules/world"
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react"

const SceneWorldVoxelSyncContext =
  createContext<SceneWorldVoxelSyncState | null>(null)

export function useSceneWorldVoxelSync(): SceneWorldVoxelSyncState {
  const state = useContext(SceneWorldVoxelSyncContext)
  if (!state) {
    throw new Error("SceneWorldVoxelSyncProvider is unavailable")
  }
  return state
}

type SceneWorldVoxelSyncProviderProps = Readonly<{
  session: WorldGameSession
  children: ReactNode
}>

export function SceneWorldVoxelSyncProvider({
  session,
  children,
}: SceneWorldVoxelSyncProviderProps) {
  const [syncState, setSyncState] = useState<SceneWorldVoxelSyncState>(() =>
    sceneBuildWorldVoxelSyncState(session)
  )
  const current = useRef(syncState)

  useEffect(() => {
    return sceneSubscribeWorldVoxelSyncState(
      session,
      (next) => {
        current.current = next
        setSyncState(next)
      },
      current.current
    )
  }, [session])

  return (
    <SceneWorldVoxelSyncContext.Provider value={syncState}>
      {children}
    </SceneWorldVoxelSyncContext.Provider>
  )
}
