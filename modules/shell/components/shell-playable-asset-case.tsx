"use client"

import { gameplayQueuePlayerResetPolicy } from "@modules/gameplay"
import {
  playerRequestRespawn,
  playerSetInputBlocked,
  usePlayerStore,
} from "@modules/player"
import { ShellSceneInset } from "@modules/shell/components/shell-scene-inset"
import type { VoxelTileCoord } from "@modules/voxel"
import {
  type WorldPlayableTileBounds,
  type WorldVoxelVolume,
  worldAttachGameSession,
  worldAttemptAtomicSessionReplacement,
  worldDetachGameSession,
  worldIsSessionGameplayBlocked,
  worldSubscribeSessionLifecycle,
} from "@modules/world"
import { Button } from "@workspace/ui/components/button"
import { type ReactNode, useCallback, useEffect, useState } from "react"

export type PlayableAssetCaseChrome = Readonly<{
  caseId: string
  status: string
  tile: VoxelTileCoord
  phase: ReturnType<typeof usePlayerStore.getState>["motion"]["phase"]
  reset: () => void
}>

type Props = Readonly<{
  caseId: string
  renderChrome?: (state: PlayableAssetCaseChrome) => ReactNode
  build: () => {
    volume: WorldVoxelVolume
    bounds: WorldPlayableTileBounds
    spawn: VoxelTileCoord
    caseBlockCount: number
  }
}>

export function ShellPlayableAssetCase({ caseId, build, renderChrome }: Props) {
  const [status, setStatus] = useState("Preparing case…")
  const tile = usePlayerStore((state) => state.tilePosition)
  const phase = usePlayerStore((state) => state.motion.phase)
  const publish = useCallback(() => {
    const layout = build()
    playerSetInputBlocked(true)
    gameplayQueuePlayerResetPolicy("lab_deterministic")
    const result = worldAttemptAtomicSessionReplacement({
      kind: "volume",
      volume: layout.volume,
      configuredSpawnTile: layout.spawn,
      bounds: layout.bounds,
    })
    if (!result.ok) {
      setStatus(`Case failed: ${result.reason}`)
      playerSetInputBlocked(false)
      return
    }
    playerRequestRespawn(layout.spawn)
    setStatus(
      `Loaded ${layout.caseBlockCount} registered case blocks · entry platform added`
    )
  }, [build])

  useEffect(() => {
    worldAttachGameSession()
    const unsubscribe = worldSubscribeSessionLifecycle(() => {
      if (!worldIsSessionGameplayBlocked()) playerSetInputBlocked(false)
    })
    publish()
    return () => {
      unsubscribe()
      worldDetachGameSession()
      playerSetInputBlocked(false)
    }
  }, [publish])

  if (renderChrome) {
    return (
      <div className="relative flex h-full min-h-0 flex-1 overflow-hidden">
        <ShellSceneInset showHud={false} gameTouchControls />
        {renderChrome({ caseId, status, tile, phase, reset: publish })}
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <header className="flex shrink-0 items-center justify-between gap-2 border-b p-3">
        <div className="min-w-0">
          <h1 className="text-sm font-medium">Playable asset case</h1>
          <p className="text-muted-foreground text-xs break-all">{caseId}</p>
          <p role="status" className="text-muted-foreground text-xs">
            {status}
          </p>
        </div>
        <span className="text-muted-foreground text-xs" data-case-player>
          Tile {tile.tileX}, {tile.tileZ} · {phase}
        </span>
        <Button size="sm" variant="outline" onClick={publish}>
          Reset case
        </Button>
      </header>
      <ShellSceneInset />
    </div>
  )
}
