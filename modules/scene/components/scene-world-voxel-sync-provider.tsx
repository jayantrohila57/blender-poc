"use client"

import {
  type SceneWorldVoxelSyncState,
  sceneBuildWorldVoxelSyncState,
} from "@modules/scene/utils/scene-build-world-voxel-sync-state"
import { scenePublishVoxelInspectorDiagnostics } from "@modules/scene/utils/scene-publish-voxel-inspector-diagnostics"
import { sceneSubscribeWorldVoxelSyncState } from "@modules/scene/utils/scene-subscribe-world-voxel-sync-state"
import type { WorldGameSession } from "@modules/world"
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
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
  const [syncState, setSyncState] = useState<SceneWorldVoxelSyncState>(() => {
    const initial = sceneBuildWorldVoxelSyncState(session)
    scenePublishVoxelInspectorDiagnostics(initial)
    return initial
  })

  useEffect(() => {
    return sceneSubscribeWorldVoxelSyncState(session, setSyncState)
  }, [session])

  return (
    <SceneWorldVoxelSyncContext.Provider value={syncState}>
      {children}
    </SceneWorldVoxelSyncContext.Provider>
  )
}
