"use client"

import { LabInspector } from "@modules/lab/components/lab-inspector"
import { LabViewport } from "@modules/lab/components/lab-viewport"
import type { LabScenarioCategory } from "@modules/lab/lab-scenario.types"
import {
  LAB_SCENARIOS,
  labScenarioById,
} from "@modules/lab/lab-scenario-registry"
import { labRunScenario } from "@modules/lab/utils/lab-run-scenario"
import { playerRequestRespawn, playerSetInputBlocked } from "@modules/player"
import {
  worldIsSessionGameplayBlocked,
  worldSubscribeSessionLifecycle,
} from "@modules/world"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@workspace/ui/components/sidebar"
import { cn } from "@workspace/ui/lib/utils"
import { FlaskConicalIcon, RotateCcwIcon } from "lucide-react"
import { useCallback, useEffect, useMemo, useState } from "react"

const CATEGORY_LABEL: Record<LabScenarioCategory, string> = {
  movement: "Movement",
  gravity: "Gravity",
  jumping: "Jumping",
  input: "Input",
  camera: "Camera",
  voxel: "Voxel engine",
  terrain: "Terrain",
  environment: "Environment",
  water: "Water",
  interaction: "Interaction",
  hazards: "Hazards",
  entities: "Entities",
  lighting: "Lighting",
  editor: "Editor",
  objectives: "Objectives",
  lifecycle: "Lifecycle",
  performance: "Performance",
}

export function LabShell() {
  const [query, setQuery] = useState("")
  const [selectedId, setSelectedId] = useState(LAB_SCENARIOS[0]?.id ?? "")
  const [message, setMessage] = useState<string | null>(null)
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
    const map = new Map<LabScenarioCategory, typeof filtered>()
    for (const scenario of filtered) {
      const list = map.get(scenario.category) ?? []
      list.push(scenario)
      map.set(scenario.category, list)
    }
    return map
  }, [query])

  const loadScenario = useCallback((id: string) => {
    const scenario = labScenarioById(id)
    if (!scenario) return
    setSelectedId(id)
    if (!scenario.runnable) {
      setMessage("Scenario metadata only — not runnable yet.")
      return
    }
    const result = labRunScenario(scenario)
    setMessage(
      result.ok ? `Loaded ${scenario.title}` : `Load failed: ${result.reason}`
    )
  }, [])

  useEffect(() => {
    const initial = LAB_SCENARIOS.find((s) => s.runnable)
    if (initial) loadScenario(initial.id)
  }, [loadScenario])

  useEffect(() => {
    return worldSubscribeSessionLifecycle(() => {
      if (!worldIsSessionGameplayBlocked()) playerSetInputBlocked(false)
    })
  }, [])

  return (
    <SidebarProvider className="flex min-h-0 flex-1">
      <Sidebar className="border-r">
        <SidebarHeader className="gap-2 p-3">
          <div className="flex items-center gap-2 font-medium">
            <FlaskConicalIcon className="size-4" />
            Developer Lab
          </div>
          <Input
            placeholder="Search scenarios…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </SidebarHeader>
        <SidebarContent className="gap-0 overflow-y-auto">
          {[...grouped.entries()].map(([category, scenarios]) => (
            <SidebarGroup key={category}>
              <SidebarGroupLabel>{CATEGORY_LABEL[category]}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {scenarios.map((scenario) => (
                    <SidebarMenuItem key={scenario.id}>
                      <SidebarMenuButton
                        isActive={scenario.id === selectedId}
                        onClick={() => loadScenario(scenario.id)}
                        tooltip={scenario.title}
                      >
                        <span className="truncate">{scenario.title}</span>
                        <span
                          className={cn(
                            "text-muted-foreground ml-auto text-xs capitalize",
                            scenario.status === "manually_verified" &&
                              "text-green-600"
                          )}
                        >
                          {scenario.status}
                        </span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>
      </Sidebar>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center gap-2 border-b px-3 py-2">
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-medium">{selected?.title ?? "Lab"}</h1>
            <p className="text-muted-foreground text-xs">
              {message ?? selected?.description}
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => selected && loadScenario(selected.id)}
          >
            <RotateCcwIcon />
            Reload
          </Button>
          <Button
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
        <div className="grid min-h-0 flex-1 lg:grid-cols-[1fr_22rem]">
          <LabViewport />
          <aside className="min-h-0 overflow-y-auto border-l p-3">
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
            <LabInspector />
          </aside>
        </div>
      </div>
    </SidebarProvider>
  )
}
