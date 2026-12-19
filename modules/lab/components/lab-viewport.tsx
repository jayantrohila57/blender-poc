"use client"

import { SceneCanvasShellFallback } from "@modules/scene"
import dynamic from "next/dynamic"

const SceneGameCanvas = dynamic(
  () =>
    import("@modules/scene").then((module) => ({
      default: module.SceneGameCanvas,
    })),
  {
    ssr: false,
    loading: () => <SceneCanvasShellFallback placement="inset" />,
  }
)

const InteractionsKeyboardListener = dynamic(
  () =>
    import("@modules/interactions").then((module) => ({
      default: module.InteractionsKeyboardListener,
    })),
  { ssr: false }
)

const PlayerTouchDirectionalPad = dynamic(
  () =>
    import("@modules/player").then((module) => ({
      default: module.PlayerTouchDirectionalPad,
    })),
  { ssr: false }
)

export function LabViewport() {
  return (
    <div className="relative h-full min-h-0 w-full flex-1">
      <SceneGameCanvas placement="inset" />
      <InteractionsKeyboardListener />
      <PlayerTouchDirectionalPad />
    </div>
  )
}
