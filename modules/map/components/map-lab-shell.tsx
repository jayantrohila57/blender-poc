"use client"

import { MapExpanded } from "@modules/map/components/map-expanded"
import { MapMinimap } from "@modules/map/components/map-minimap"
import { useMapSessionSync } from "@modules/map/hooks/map-use-session-sync"
import {
  MapManagerProvider,
  useMapManager,
} from "@modules/map/stores/map-manager-context"
import { mapLabSeedDemoMarkers } from "@modules/map/utils/map-lab-demo-markers"
import {
  MAP_LAB_SCENARIOS,
  type MapLabScenarioId,
} from "@modules/map/utils/map-lab-scenarios"
import { playerRequestRespawn, playerSetInputBlocked } from "@modules/player"
import { SceneCanvasShellFallback } from "@modules/scene"
import { VOXEL_BLOCK } from "@modules/voxel"
import {
  worldAttachGameSession,
  worldAttemptAtomicSessionReplacement,
  worldDetachGameSession,
} from "@modules/world"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import dynamic from "next/dynamic"
import { useCallback, useEffect, useState } from "react"

const SceneGameCanvas = dynamic(
  () =>
    import("@modules/scene").then((module) => ({
      default: module.SceneGameCanvas,
    })),
  {
    ssr: false,
    loading: () => <SceneCanvasShellFallback placement="inset" />,
  }
)

function MapLabShellInner() {
  const manager = useMapManager()
  useMapSessionSync()
  const [activeScenario, setActiveScenario] = useState<MapLabScenarioId>("flat")
  const [status, setStatus] = useState<string>("Ready")

  useEffect(() => {
    worldAttachGameSession()
    return () => {
      worldDetachGameSession()
    }
  }, [])

  const loadScenario = useCallback(
    (scenarioId: MapLabScenarioId) => {
      const scenario = MAP_LAB_SCENARIOS.find(
        (entry) => entry.id === scenarioId
      )
      if (!scenario) return
      const layout = scenario.build()
      const result = worldAttemptAtomicSessionReplacement({
        kind: "volume",
        volume: layout.volume,
        configuredSpawnTile: layout.spawn,
        bounds: layout.bounds,
      })
      if (!result.ok) {
        setStatus(`Failed to load scenario: ${result.reason}`)
        return
      }
      setActiveScenario(scenarioId)
      mapLabSeedDemoMarkers(manager, scenarioId)
      playerRequestRespawn(layout.spawn)
      setStatus(
        `Loaded “${scenario.title}” (session gen ${result.sessionGeneration})`
      )
    },
    [manager]
  )

  useEffect(() => {
    playerSetInputBlocked(false)
    loadScenario("flat")
  }, [loadScenario])

  const mutateVoxel = useCallback(() => {
    const session = manager.getSessionBinding().session
    if (!session) return
    session.volume.batch(() => {
      session.volume.placeBlock(
        { cellX: 2, cellY: WORLD_FLOOR_CELL_Y, cellZ: 2 },
        VOXEL_BLOCK.CRATE
      )
    })
    setStatus("Placed demo crate at (2, 0, 2)")
  }, [manager])

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-4 p-4 lg:flex-row">
      <section className="flex min-h-[40vh] min-w-0 flex-1 flex-col gap-2">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-semibold">Map Lab</h1>
            <p className="text-muted-foreground text-sm">
              Isolated map manager demos — markers are labelled demo data, not
              gameplay objectives.
            </p>
          </div>
          <MapMinimap coverage={20} className="w-36 shrink-0" />
        </header>
        <div className="border-border relative min-h-[280px] flex-1 overflow-hidden rounded-md border">
          <SceneGameCanvas placement="inset" />
        </div>
        <output className="text-muted-foreground text-xs">{status}</output>
      </section>
      <aside className="border-border flex w-full shrink-0 flex-col gap-3 rounded-md border p-3 lg:w-[420px]">
        <h2 className="text-sm font-medium">Scenarios</h2>
        <div className="flex flex-col gap-1">
          {MAP_LAB_SCENARIOS.map((scenario) => (
            <Button
              key={scenario.id}
              type="button"
              size="sm"
              variant={activeScenario === scenario.id ? "default" : "outline"}
              className="justify-start"
              onClick={() => loadScenario(scenario.id)}
            >
              {scenario.title}
            </Button>
          ))}
        </div>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={mutateVoxel}
        >
          Dynamic voxel: place crate
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => {
            const result = worldAttemptAtomicSessionReplacement({
              kind: "seeded-reset",
            })
            setStatus(
              result.ok
                ? "World reset to seeded fixture"
                : `Reset failed: ${result.reason}`
            )
          }}
        >
          Reset to seeded world
        </Button>
        <div className={cn("min-h-[360px] flex-1")}>
          <MapExpanded coverage={40} />
        </div>
      </aside>
    </div>
  )
}

export function MapLabShell() {
  return (
    <MapManagerProvider>
      <MapLabShellInner />
    </MapManagerProvider>
  )
}
