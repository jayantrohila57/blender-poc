"use client"

import { LabInspectorPanel } from "@modules/lab/components/lab-inspector-panel"
import { LabScenarioSidebar } from "@modules/lab/components/lab-scenario-sidebar"
import { LabViewport } from "@modules/lab/components/lab-viewport"
import {
  LAB_SCENARIOS,
  labScenarioById,
} from "@modules/lab/lab-scenario-registry"
import {
  labExecuteScenarioLoad,
  labInitialMillionMessage,
  labMillionProgressLabel,
  labWaitForWorldSessionReady,
} from "@modules/lab/utils/lab-shell-load-scenario"
import { playerRequestRespawn, playerSetInputBlocked } from "@modules/player"
import {
  worldIsSessionGameplayBlocked,
  worldSubscribeSessionLifecycle,
} from "@modules/world"
import { Button } from "@workspace/ui/components/button"
import { RotateCcwIcon } from "lucide-react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

export function LabShell() {
  const [query, setQuery] = useState("")
  const [selectedId, setSelectedId] = useState(LAB_SCENARIOS[0]?.id ?? "")
  const [message, setMessage] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const pendingScenarioId = useRef<string | null>(null)
  const loadToken = useRef(0)
  const selected = labScenarioById(selectedId)

  const grouped = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const filtered = LAB_SCENARIOS.filter((scenario) => {
      if (!needle) return true
      return (
        scenario.title.toLowerCase().includes(needle) ||
        scenario.id.includes(needle) ||
        scenario.description.toLowerCase().includes(needle)
      )
    })
    const map = new Map<
      (typeof LAB_SCENARIOS)[number]["category"],
      typeof filtered
    >()
    for (const scenario of filtered) {
      const list = map.get(scenario.category) ?? []
      list.push(scenario)
      map.set(scenario.category, list)
    }
    return map
  }, [query])

  const applyLoadResult = useCallback(
    (
      token: number,
      title: string,
      result: { ok: boolean; reason?: string }
    ) => {
      if (token !== loadToken.current) return
      setLoading(false)
      if (result.ok) {
        setMessage(`Loaded ${title}`)
      } else {
        setMessage(`Load failed: ${result.reason ?? "unknown"}`)
      }
    },
    []
  )

  const loadScenario = useCallback(
    async (id: string) => {
      const scenario = labScenarioById(id)
      if (!scenario) return
      const token = ++loadToken.current
      setSelectedId(id)
      if (!scenario.runnable) {
        setMessage("Scenario metadata only — not runnable yet.")
        return
      }
      pendingScenarioId.current = id
      playerSetInputBlocked(true)
      setLoading(true)
      const isStale = () => token !== loadToken.current
      const ready = await labWaitForWorldSessionReady(isStale)
      if (!ready) {
        applyLoadResult(token, scenario.title, {
          ok: false,
          reason: isStale() ? "stale-load" : "world-not-ready",
        })
        return
      }
      if (scenario.id === "voxel-million-storage") {
        setMessage(labInitialMillionMessage())
      }
      const result = await labExecuteScenarioLoad(
        scenario,
        scenario.id === "voxel-million-storage"
          ? (placed, total) => {
              if (token !== loadToken.current) return
              setMessage(labMillionProgressLabel(placed, total))
            }
          : undefined
      )
      applyLoadResult(token, scenario.title, result)
    },
    [applyLoadResult]
  )

  useEffect(() => {
    return worldSubscribeSessionLifecycle(() => {
      if (worldIsSessionGameplayBlocked()) return
      playerSetInputBlocked(false)
      const pending = pendingScenarioId.current
      if (!pending) return
      const scenario = labScenarioById(pending)
      if (scenario?.runnable) {
        playerRequestRespawn()
        pendingScenarioId.current = null
      }
    })
  }, [])

  useEffect(() => {
    const initial = LAB_SCENARIOS.find((s) => s.runnable)
    if (!initial) return
    const retry = window.setInterval(() => {
      if (worldIsSessionGameplayBlocked()) return
      window.clearInterval(retry)
      void loadScenario(initial.id)
    }, 200)
    return () => window.clearInterval(retry)
  }, [loadScenario])

  return (
    <div className="flex min-h-0 min-w-0 flex-1">
      <LabScenarioSidebar
        disabled={loading}
        grouped={grouped}
        onQueryChange={setQuery}
        onSelect={(id) => void loadScenario(id)}
        query={query}
        selectedId={selectedId}
      />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center gap-2 border-b px-3 py-2">
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-medium">{selected?.title ?? "Lab"}</h1>
            <p className="text-muted-foreground text-xs">
              {message ?? selected?.description}
            </p>
          </div>
          <Button
            disabled={loading}
            size="sm"
            variant="outline"
            onClick={() => selected && void loadScenario(selected.id)}
          >
            <RotateCcwIcon />
            Reload
          </Button>
          <Button
            disabled={loading}
            size="sm"
            variant="outline"
            onClick={() => {
              playerSetInputBlocked(true)
              playerRequestRespawn()
              setMessage("Respawn requested")
            }}
          >
            Respawn
          </Button>
        </header>
        <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,22rem)]">
          <LabViewport />
          <aside className="bg-sidebar/30 min-h-0 overflow-y-auto border-l p-3">
            {selected ? (
              <div className="text-muted-foreground mb-4 space-y-2 text-xs">
                <p>
                  <span className="text-foreground font-medium">
                    Instructions:
                  </span>{" "}
                  {selected.instructions}
                </p>
                <p>
                  <span className="text-foreground font-medium">Expected:</span>{" "}
                  {selected.expectedBehaviour}
                </p>
                {selected.limitations ? (
                  <p>
                    <span className="text-foreground font-medium">Limits:</span>{" "}
                    {selected.limitations}
                  </p>
                ) : null}
              </div>
            ) : null}
            <LabInspectorPanel />
          </aside>
        </div>
      </div>
    </div>
  )
}
