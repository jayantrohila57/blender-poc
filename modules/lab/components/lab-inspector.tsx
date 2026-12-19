"use client"

import { WorldInspector } from "@modules/world"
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

export function LabInspector() {
  return (
    <div className="flex flex-col gap-4" data-slot="lab-inspector">
      <Suspense fallback={null}>
        <PlayerInspector lab />
      </Suspense>
      <Suspense fallback={null}>
        <SceneMetricsInspector />
      </Suspense>
      <WorldInspector lab />
    </div>
  )
}
