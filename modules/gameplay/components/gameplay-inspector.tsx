"use client"

import {
  InspectorAccordion,
  InspectorAccordionSection,
} from "@modules/_shared/components/inspector-accordion"
import { InspectorPropertyGrid } from "@modules/_shared/components/inspector-property-row"
import type { GameplayEvent } from "@modules/gameplay/gameplay-event.types"
import { useGameplayPlayerAttributes } from "@modules/gameplay/stores/gameplay-player-attributes-store"
import { useGameplayRuntime } from "@modules/gameplay/stores/gameplay-runtime-store"
import {
  gameplayPeekEvents,
  gameplaySubscribeEvents,
} from "@modules/gameplay/utils/gameplay-event-log"
import { playerRequestRespawn, playerSetInputBlocked } from "@modules/player"
import { Button } from "@workspace/ui/components/button"
import { useSyncExternalStore } from "react"

function formatEvent(event: GameplayEvent): string {
  const tile =
    event.tile === undefined
      ? ""
      : ` @ ${event.tile.tileX}, ${event.tile.tileZ}`
  const detail = event.detail ? ` (${event.detail})` : ""
  return `${event.kind}${tile}${detail}`
}

export function GameplayInspector() {
  const runtime = useGameplayRuntime()
  const hp = useGameplayPlayerAttributes((state) => state.hp)
  const events = useSyncExternalStore(
    gameplaySubscribeEvents,
    gameplayPeekEvents,
    gameplayPeekEvents
  )

  return (
    <InspectorAccordion defaultOpen={["rules", "events"]}>
      <InspectorAccordionSection title="Rules" value="rules">
        <InspectorPropertyGrid
          items={[
            {
              label: "HP",
              value: `${Math.round(hp.current * 10) / 10}/${hp.max}`,
            },
            {
              label: "Checkpoint",
              value: runtime.checkpointTile
                ? `${runtime.checkpointTile.tileX}, ${runtime.checkpointTile.tileZ}`
                : "—",
            },
            {
              label: "Objectives",
              value: runtime.objectives.length
                ? `${runtime.objectives.filter((o) => o.completed).length}/${runtime.objectives.length}`
                : "—",
            },
            {
              label: "All complete",
              value: runtime.allObjectivesComplete ? "Yes" : "No",
            },
          ]}
        />
        {runtime.objectives.map((entry) => (
          <p
            key={entry.definition.id}
            className="text-muted-foreground mt-2 text-xs"
          >
            {entry.definition.title}:{" "}
            {entry.completed ? "done" : entry.definition.kind}
          </p>
        ))}
        <Button
          className="mt-3 w-full"
          size="sm"
          variant="outline"
          onClick={() => {
            const tile = runtime.checkpointTile
            if (!tile) return
            playerSetInputBlocked(true)
            playerRequestRespawn(tile)
          }}
          disabled={!runtime.checkpointTile}
        >
          Restore checkpoint
        </Button>
      </InspectorAccordionSection>
      <InspectorAccordionSection title="Recent events" value="events">
        <ul className="text-muted-foreground space-y-1 text-xs">
          {[...events]
            .reverse()
            .slice(0, 12)
            .map((event) => (
              <li key={event.id}>{formatEvent(event)}</li>
            ))}
          {!events.length ? <li>—</li> : null}
        </ul>
      </InspectorAccordionSection>
    </InspectorAccordion>
  )
}
