"use client"

import { useShellSidebarStore } from "@features/sidebar"
import { useAbilitiesLifecycleTick } from "@modules/abilities/hooks/abilities-use-lifecycle-tick"
import {
  gamePrototypeMarkSessionStarted,
  gamePrototypePeekRuntime,
  gamePrototypePublishSessionAsync,
  gamePrototypeSetLifecycle,
  gamePrototypeSetPreviewMode,
  gamePrototypeSetStatusMessage,
  gamePrototypeWaitForVoxelColliders,
  useGamePrototypeRuntime,
} from "@modules/game-prototype"
import { useGameplayRuntime } from "@modules/gameplay"
import { LabViewport } from "@modules/lab/components/lab-viewport"
import { playerRequestRespawn, playerSetInputBlocked } from "@modules/player"
import type { VoxelTileCoord } from "@modules/voxel"
import {
  worldIsSessionGameplayBlocked,
  worldSubscribeSessionLifecycle,
  worldWaitForAttachedSession,
} from "@modules/world"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import dynamic from "next/dynamic"
import { useCallback, useEffect, useRef, useState } from "react"
import { GamePrototypeNav } from "./game-prototype-nav"

const GamePrototypeInspectorPanel = dynamic(
  () =>
    import("./game-prototype-inspector-panel").then((module) => ({
      default: module.GamePrototypeInspectorPanel,
    })),
  { ssr: false }
)

export function GamePrototypePlayShell() {
  const previewMode = useGamePrototypeRuntime((state) => state.previewMode)
  const lifecycle = useGamePrototypeRuntime((state) => state.lifecycle)
  const statusMessage = useGamePrototypeRuntime((state) => state.statusMessage)
  const allComplete = useGameplayRuntime((state) => state.allObjectivesComplete)
  const [pauseOpen, setPauseOpen] = useState(false)
  const loadToken = useRef(0)
  const pendingSpawn = useRef<VoxelTileCoord | null>(null)
  const setLeftOpen = useShellSidebarStore((state) => state.setLeftOpen)

  const abilitiesTickEnabled =
    lifecycle === "playing" || lifecycle === "loading"
  useAbilitiesLifecycleTick(abilitiesTickEnabled)

  useEffect(() => {
    return worldSubscribeSessionLifecycle(() => {
      if (worldIsSessionGameplayBlocked()) return
      const phase = gamePrototypePeekRuntime().lifecycle
      if (phase === "paused" || phase === "completed") return
      const spawn = pendingSpawn.current
      if (spawn) {
        playerRequestRespawn(spawn)
        pendingSpawn.current = null
      }
      playerSetInputBlocked(false)
    })
  }, [])

  const generateWorld = useCallback(async () => {
    const token = ++loadToken.current
    gamePrototypeSetLifecycle("loading")
    gamePrototypeSetStatusMessage("Waiting for canvas…")
    playerSetInputBlocked(true)
    const isStale = () => token !== loadToken.current
    const attached = await worldWaitForAttachedSession(isStale)
    if (!attached) {
      if (isStale()) return
      gamePrototypeSetLifecycle("failed")
      gamePrototypeSetStatusMessage("world-not-ready")
      playerSetInputBlocked(false)
      return
    }
    gamePrototypeSetStatusMessage("Generating world…")
    const result = await gamePrototypePublishSessionAsync(
      gamePrototypePeekRuntime().config.world,
      {
        onProgress: (percent) => {
          if (isStale()) return
          gamePrototypeSetStatusMessage(`Generating world… ${percent}%`)
        },
      }
    )
    if (token !== loadToken.current) return
    if (!result.ok) {
      gamePrototypeSetLifecycle("failed")
      gamePrototypeSetStatusMessage(result.reason)
      playerSetInputBlocked(false)
      return
    }
    gamePrototypeSetStatusMessage("Preparing physics…")
    const collidersReady = await gamePrototypeWaitForVoxelColliders(isStale)
    if (token !== loadToken.current) return
    if (!collidersReady) {
      gamePrototypeSetLifecycle("failed")
      gamePrototypeSetStatusMessage("voxel-colliders-not-ready")
      playerSetInputBlocked(false)
      return
    }
    pendingSpawn.current = result.spawn
    gamePrototypeMarkSessionStarted(result.sessionId)
    gamePrototypeSetStatusMessage(
      `Spawn (${result.spawn.tileX}, ${result.spawn.tileZ})`
    )
    if (!worldIsSessionGameplayBlocked()) {
      playerRequestRespawn(result.spawn)
      pendingSpawn.current = null
      playerSetInputBlocked(false)
    }
  }, [])

  useEffect(() => {
    void generateWorld()
  }, [generateWorld])

  useEffect(() => {
    setLeftOpen(!previewMode)
  }, [previewMode, setLeftOpen])

  useEffect(() => {
    if (allComplete && lifecycle === "playing") {
      gamePrototypeSetLifecycle("completed")
      playerSetInputBlocked(true)
    }
  }, [allComplete, lifecycle])

  const handlePause = useCallback(() => {
    setPauseOpen(true)
    gamePrototypeSetLifecycle("paused")
    playerSetInputBlocked(true)
  }, [])

  const handleResume = useCallback(() => {
    setPauseOpen(false)
    gamePrototypeSetLifecycle("playing")
    if (!worldIsSessionGameplayBlocked()) {
      playerSetInputBlocked(false)
    }
  }, [])

  const handleRestart = useCallback(() => {
    setPauseOpen(false)
    pendingSpawn.current = null
    void generateWorld()
  }, [generateWorld])

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {!previewMode ? <GamePrototypeNav /> : null}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="flex items-center justify-between gap-2 border-b px-3 py-2 text-sm">
            <span className="text-muted-foreground">
              {statusMessage ?? lifecycle}
            </span>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => gamePrototypeSetPreviewMode(!previewMode)}
              >
                {previewMode ? "Exit preview" : "Game preview"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handlePause}
              >
                Pause
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleRestart}
              >
                Restart
              </Button>
            </div>
          </div>
          <div className="relative min-h-0 flex-1">
            <LabViewport />
          </div>
        </div>
        {!previewMode ? (
          <aside className="flex w-full max-w-md min-w-72 flex-col border-t lg:max-h-none lg:w-80 lg:border-t-0 lg:border-l">
            <GamePrototypeInspectorPanel />
          </aside>
        ) : null}
      </div>
      <Dialog open={pauseOpen} onOpenChange={setPauseOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Paused</DialogTitle>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:justify-start">
            <Button type="button" onClick={handleResume}>
              Resume
            </Button>
            <Button type="button" variant="outline" onClick={handleRestart}>
              Restart
            </Button>
            <Button
              type="button"
              variant="ghost"
              render={<a href="/game-prototype/configuration" />}
            >
              Settings
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={lifecycle === "completed"}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Destination reached</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground text-sm">
            Session complete. Restart to play again.
          </p>
          <DialogFooter>
            <Button type="button" onClick={handleRestart}>
              Restart
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
