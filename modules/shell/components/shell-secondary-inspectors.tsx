"use client"

import { Separator } from "@workspace/ui/components/separator"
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

const SceneViewportInspector = dynamic(
  () =>
    import("@modules/scene/components/scene-viewport-inspector").then(
      (module) => ({
        default: module.SceneViewportInspector,
      })
    ),
  { ssr: false }
)

export function ShellSecondaryInspectors() {
  return (
    <div
      className="flex w-full min-w-0 flex-col gap-6 group-data-[collapsible=icon]:hidden"
      data-slot="shell-secondary-inspectors"
    >
      <PlayerInspector />
      <Separator />
      <WorldInspector />
      <Separator />
      <SceneViewportInspector />
    </div>
  )
}
