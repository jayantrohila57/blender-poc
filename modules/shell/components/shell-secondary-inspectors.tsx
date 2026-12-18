"use client"

import {
  InspectorAccordion,
  InspectorAccordionSection,
} from "@modules/_shared/components/inspector-accordion"
import dynamic from "next/dynamic"

const PlayerInspector = dynamic(
  () =>
    import("@modules/player/components/player-inspector").then((module) => ({
      default: module.PlayerInspector,
    })),
  { ssr: false }
)

const WorldInspector = dynamic(
  () =>
    import("@modules/world/components/world-inspector").then((module) => ({
      default: module.WorldInspector,
    })),
  { ssr: false }
)

const SHELL_INSPECTOR_PANELS = ["player", "world"] as const

export function ShellSecondaryInspectors() {
  return (
    <div
      className="flex w-full min-w-0 flex-col group-data-[collapsible=icon]:hidden"
      data-slot="shell-secondary-inspectors"
    >
      <InspectorAccordion defaultOpen={[...SHELL_INSPECTOR_PANELS]}>
        <InspectorAccordionSection
          title="Player"
          triggerClassName="text-base font-semibold"
          value="player"
        >
          <PlayerInspector />
        </InspectorAccordionSection>

        <InspectorAccordionSection
          title="World"
          triggerClassName="text-base font-semibold"
          value="world"
        >
          <WorldInspector />
        </InspectorAccordionSection>
      </InspectorAccordion>
    </div>
  )
}
