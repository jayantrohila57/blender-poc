"use client"

import type { LabFocusedScenarioGroup } from "@modules/lab/lab-player-workspace"
import { labScenarioById } from "@modules/lab/lab-scenario-registry"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { useState } from "react"

type Props = Readonly<{
  groups: readonly LabFocusedScenarioGroup[]
  selectedId: string
  onSelect: (id: string) => void
  disabled?: boolean
}>

export function LabFocusedScenarioSidebar({
  groups,
  selectedId,
  onSelect,
  disabled,
}: Props) {
  const [query, setQuery] = useState("")
  const needle = query.trim().toLowerCase()
  return (
    <aside
      aria-label="Player scenarios"
      className="bg-sidebar flex w-52 shrink-0 flex-col gap-3 overflow-y-auto border-r p-3"
    >
      <Input
        aria-label="Filter player scenarios"
        placeholder="Find a scenario…"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {groups.map((group) => {
        const scenarios = group.ids.flatMap((id) => {
          const scenario = labScenarioById(id)
          return scenario &&
            (!needle ||
              `${group.label} ${scenario.title} ${scenario.description}`
                .toLowerCase()
                .includes(needle))
            ? [scenario]
            : []
        })
        if (!scenarios.length) return null
        return (
          <section key={group.label} className="flex flex-col gap-1">
            <h2 className="text-muted-foreground px-2 text-xs font-medium">
              {group.label}
            </h2>
            {scenarios.map((scenario) => (
              <Button
                key={scenario.id}
                disabled={disabled}
                variant={selectedId === scenario.id ? "secondary" : "ghost"}
                aria-current={selectedId === scenario.id ? "true" : undefined}
                className="h-auto min-h-8 w-full justify-start text-left text-xs whitespace-normal"
                onClick={() => onSelect(scenario.id)}
              >
                {scenario.title}
              </Button>
            ))}
          </section>
        )
      })}
    </aside>
  )
}
