"use client"

import { MapGameplayViewportShell, MapManagerProvider } from "@modules/map"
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

const MapViewportOverlay = dynamic(
  () =>
    import("@modules/map/components/map-viewport-overlay").then((module) => ({
      default: module.MapViewportOverlay,
    })),
  { ssr: false }
)

const GameplayPlayerHud = dynamic(
  () =>
    import("@modules/gameplay").then((module) => ({
      default: module.GameplayPlayerHud,
    })),
  { ssr: false }
)

export function LabViewport() {
  return (
    <MapManagerProvider>
      <MapGameplayViewportShell>
        <div className="relative h-full min-h-0 w-full flex-1">
          <SceneGameCanvas placement="inset" />
          <GameplayPlayerHud />
          <InteractionsKeyboardListener />
          <MapViewportOverlay />
          <PlayerTouchDirectionalPad />
        </div>
      </MapGameplayViewportShell>
    </MapManagerProvider>
  )
}
