"use client"

import {
  InspectorAccordion,
  InspectorAccordionSection,
} from "@features/inspector"
import { useGamePrototypeRuntime } from "@modules/game-prototype"
import dynamic from "next/dynamic"
import { Suspense } from "react"

const PlayerInspector = dynamic(
  () =>
    import("@modules/player").then((module) => ({
      default: module.PlayerInspector,
    })),
  { ssr: false }
)

const WorldInspector = dynamic(
  () =>
    import("@modules/world").then((module) => ({
      default: module.WorldInspector,
    })),
  { ssr: false }
)

const GameplayInspector = dynamic(
  () =>
    import("@modules/gameplay").then((module) => ({
      default: module.GameplayInspector,
    })),
  { ssr: false }
)

const GameplayPlayerAttributesInspector = dynamic(
  () =>
    import("@modules/gameplay").then((module) => ({
      default: module.GameplayPlayerAttributesInspector,
    })),
  { ssr: false }
)

const SceneMetricsInspector = dynamic(
  () =>
    import("@modules/scene").then((module) => ({
      default: module.SceneMetricsInspector,
    })),
  { ssr: false }
)

export function GamePrototypeInspectorPanel() {
  const lifecycle = useGamePrototypeRuntime((state) => state.lifecycle)
  const meta = useGamePrototypeRuntime((state) => state.meta)
  const seed = useGamePrototypeRuntime(
    (state) => state.config.world.generation.seed
  )

  return (
    <div
      className="w-full min-w-0 overflow-y-auto p-3"
      data-slot="game-prototype-inspector"
    >
      <InspectorAccordion
        defaultOpen={[
          "session",
          "player",
          "attributes",
          "world",
          "gameplay",
          "performance",
        ]}
      >
        <InspectorAccordionSection title="Session" value="session">
          <dl className="grid gap-2 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Lifecycle</dt>
              <dd>{lifecycle}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Session</dt>
              <dd>{meta.sessionId ?? "—"}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">World seed</dt>
              <dd>{seed}</dd>
            </div>
          </dl>
        </InspectorAccordionSection>
        <InspectorAccordionSection title="Player" value="player">
          <Suspense fallback={null}>
            <PlayerInspector lab />
          </Suspense>
        </InspectorAccordionSection>
        <InspectorAccordionSection title="Attributes" value="attributes">
          <Suspense fallback={null}>
            <GameplayPlayerAttributesInspector />
          </Suspense>
        </InspectorAccordionSection>
        <InspectorAccordionSection title="World" value="world">
          <Suspense fallback={null}>
            <WorldInspector />
          </Suspense>
        </InspectorAccordionSection>
        <InspectorAccordionSection title="Gameplay" value="gameplay">
          <Suspense fallback={null}>
            <GameplayInspector />
          </Suspense>
        </InspectorAccordionSection>
        <InspectorAccordionSection title="Performance" value="performance">
          <Suspense fallback={null}>
            <SceneMetricsInspector />
          </Suspense>
        </InspectorAccordionSection>
      </InspectorAccordion>
    </div>
  )
}
