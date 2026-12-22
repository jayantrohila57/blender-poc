"use client"

import type { GameLevelProfile } from "@assets/registry"
import { gamePrototypeMountLevel } from "@modules/game-prototype"
import { resourcesRuntimeReset } from "@modules/resources"
import {
  type GameSaveSnapshot,
  gameRefreshAuthoredCheckpoint,
  gameRestoreCheckpoint,
} from "@modules/save"
import type { WorldFlatGroundProfile } from "@modules/world"
import { useCallback, useEffect, useRef, useState } from "react"

type Mounted = ReturnType<typeof gamePrototypeMountLevel>
type StartResult = { ready: boolean; message: string }
function startSession(
  session: Mounted,
  snapshot?: GameSaveSnapshot | null,
  ground?: WorldFlatGroundProfile
): StartResult {
  if (snapshot) {
    session.stopGround()
    snapshot = gameRefreshAuthoredCheckpoint(snapshot, ground)
    gameRestoreCheckpoint(snapshot)
    session.startGround(
      snapshot.pose.tile,
      snapshot.trail,
      snapshot.zones,
      snapshot.pickups
    )
    return { ready: true, message: "Adventure restored" }
  }
  const result = session.reset()
  if (!result.ok) return { ready: false, message: result.reason }
  resourcesRuntimeReset(result.sessionGeneration)
  return { ready: true, message: "Level rules applied" }
}

export function useGameWorldSession(
  level: GameLevelProfile | undefined,
  snapshot: GameSaveSnapshot | null | undefined
) {
  const ground = level?.flatGround
  const mounted = useRef<Mounted | null>(null)
  const [ready, setReady] = useState(false)
  const [status, setStatus] = useState("Loading level…")
  const start = useCallback(
    (session: Mounted, saved?: GameSaveSnapshot | null) => {
      try {
        const result = startSession(session, saved, ground)
        setReady(result.ready)
        setStatus(result.message)
        return result
      } catch (e) {
        const message = e instanceof Error ? e.message : String(e)
        setReady(false)
        setStatus(message)
        return { ready: false, message }
      }
    },
    [ground]
  )
  useEffect(() => {
    if (!level) return
    const session = gamePrototypeMountLevel(level)
    mounted.current = session
    start(session, snapshot)
    return () => {
      mounted.current = null
      session.dispose()
    }
  }, [level, snapshot, start])
  function reset(saved?: GameSaveSnapshot | null) {
    const session = mounted.current
    return session
      ? start(session, saved)
      : { ready: false, message: "No active level" }
  }
  return { ready, status, reset }
}
