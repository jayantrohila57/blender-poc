"use client"

import type {
  LabScenario,
  LabScenarioCategory,
} from "@modules/lab/lab-scenario.types"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import { FlaskConicalIcon } from "lucide-react"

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

type LabScenarioSidebarProps = Readonly<{
  query: string
  onQueryChange: (value: string) => void
  grouped: ReadonlyMap<LabScenarioCategory, readonly LabScenario[]>
  selectedId: string
  onSelect: (id: string) => void
  disabled?: boolean
}>

export function LabScenarioSidebar({
  query,
  onQueryChange,
  grouped,
  selectedId,
  onSelect,
  disabled = false,
}: LabScenarioSidebarProps) {
  return (
    <nav
      className="bg-sidebar text-sidebar-foreground flex w-56 shrink-0 flex-col border-r md:w-64"
      aria-label="Lab scenarios"
    >
      <div className="flex flex-col gap-2 border-b p-3">
        <div className="flex items-center gap-2 font-medium">
          <FlaskConicalIcon className="size-4" />
          Developer Lab
        </div>
        <Input
          placeholder="Search scenarios…"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {[...grouped.entries()].map(([category, scenarios]) => (
          <div key={category} className="mb-3">
            <p className="text-muted-foreground px-2 py-1 text-xs font-medium tracking-wide uppercase">
              {CATEGORY_LABEL[category]}
            </p>
            <ul className="flex flex-col gap-0.5">
              {scenarios.map((scenario) => (
                <li key={scenario.id}>
                  <button
                    type="button"
                    disabled={disabled}
                    className={cn(
                      "hover:bg-sidebar-accent flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm",
                      scenario.id === selectedId && "bg-sidebar-accent"
                    )}
                    onClick={() => onSelect(scenario.id)}
                  >
                    <span className="truncate">{scenario.title}</span>
                    <span className="text-muted-foreground ml-auto shrink-0 text-xs">
                      {scenario.manualVerification === "blocked_hardware"
                        ? "hw"
                        : scenario.status}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  )
}
