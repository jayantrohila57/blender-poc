"use client"

import { useAbilitiesLifecycleTick } from "@modules/abilities/hooks/abilities-use-lifecycle-tick"
import {
  gamePrototypeMarkSessionStarted,
  gamePrototypePeekRuntime,
  gamePrototypePublishSession,
  gamePrototypeSetLifecycle,
  gamePrototypeSetPreviewMode,
  gamePrototypeSetStatusMessage,
  useGamePrototypeRuntime,
} from "@modules/game-prototype"
import { useGameplayRuntime } from "@modules/gameplay"
import { LabViewport } from "@modules/lab/components/lab-viewport"
import { playerRequestRespawn, playerSetInputBlocked } from "@modules/player"
import {
  worldIsSessionGameplayBlocked,
  worldWaitForSessionReady,
} from "@modules/world"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { useSidebar } from "@workspace/ui/components/sidebar"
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
  const { setOpen } = useSidebar()

  const abilitiesTickEnabled =
    lifecycle === "playing" || lifecycle === "loading"
  useAbilitiesLifecycleTick(abilitiesTickEnabled)

  const generateWorld = useCallback(async () => {
    const token = ++loadToken.current
    gamePrototypeSetLifecycle("loading")
    gamePrototypeSetStatusMessage("Generating world…")
    playerSetInputBlocked(true)
    const isStale = () => token !== loadToken.current
    const ready = await worldWaitForSessionReady(isStale)
    if (!ready) {
      if (isStale()) return
      gamePrototypeSetLifecycle("failed")
      gamePrototypeSetStatusMessage("world-not-ready")
      playerSetInputBlocked(false)
      return
    }
    const result = gamePrototypePublishSession(
      gamePrototypePeekRuntime().config.world
    )
    if (token !== loadToken.current) return
    if (!result.ok) {
      gamePrototypeSetLifecycle("failed")
      gamePrototypeSetStatusMessage(result.reason)
      playerSetInputBlocked(false)
      return
    }
    playerRequestRespawn(result.spawn)
    gamePrototypeMarkSessionStarted(result.sessionId)
    gamePrototypeSetStatusMessage(
      `Spawn (${result.spawn.tileX}, ${result.spawn.tileZ})`
    )
    if (!worldIsSessionGameplayBlocked()) {
      playerSetInputBlocked(false)
    }
  }, [])

  useEffect(() => {
    void generateWorld()
  }, [generateWorld])

  useEffect(() => {
    setOpen(!previewMode)
  }, [previewMode, setOpen])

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
    playerRequestRespawn()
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
