"use client"

import {
  InspectorAccordion,
  InspectorAccordionSection,
} from "@modules/_shared/components/inspector-accordion"
import dynamic from "next/dynamic"
import { Suspense } from "react"

const PlayerInspector = dynamic(
  () =>
    import("@modules/player").then((module) => ({
      default: module.PlayerInspector,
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

const LAB_INSPECTOR_SECTIONS = [
  "player",
  "attributes",
  "world",
  "gameplay",
  "performance",
] as const

export function LabInspectorPanel() {
  return (
    <div className="w-full min-w-0" data-slot="lab-inspector">
      <InspectorAccordion defaultOpen={[...LAB_INSPECTOR_SECTIONS]}>
        <InspectorAccordionSection
          title="Player"
          value="player"
          triggerClassName="text-base font-semibold"
        >
          <Suspense fallback={null}>
            <PlayerInspector lab />
          </Suspense>
        </InspectorAccordionSection>
        <InspectorAccordionSection
          title="Player attributes"
          value="attributes"
          triggerClassName="text-base font-semibold"
        >
          <Suspense fallback={null}>
            <GameplayPlayerAttributesInspector />
          </Suspense>
        </InspectorAccordionSection>
        <InspectorAccordionSection
          title="World"
          value="world"
          triggerClassName="text-base font-semibold"
        >
          <Suspense fallback={null}>
            <WorldInspector lab />
          </Suspense>
        </InspectorAccordionSection>
        <InspectorAccordionSection
          title="Gameplay"
          value="gameplay"
          triggerClassName="text-base font-semibold"
        >
          <Suspense fallback={null}>
            <GameplayInspector />
          </Suspense>
        </InspectorAccordionSection>
        <InspectorAccordionSection
          title="Performance"
          value="performance"
          triggerClassName="text-base font-semibold"
        >
          <Suspense fallback={null}>
            <SceneMetricsInspector embedded />
          </Suspense>
        </InspectorAccordionSection>
      </InspectorAccordion>
    </div>
  )
}
