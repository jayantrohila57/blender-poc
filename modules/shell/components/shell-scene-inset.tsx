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

const PlayerTouchDirectionalPad = dynamic(
  () =>
    import("@modules/player").then((module) => ({
      default: module.PlayerTouchDirectionalPad,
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

export function ShellSceneInset({
  showHud = true,
  gameTouchControls = false,
  showJumpControl = true,
  forceTouchControls = false,
}: Readonly<{
  showHud?: boolean
  gameTouchControls?: boolean
  showJumpControl?: boolean
  forceTouchControls?: boolean
}>) {
  return (
    <div className="relative h-full min-h-0 w-full flex-1">
      <SceneGameCanvas placement="inset" />
      {showHud && <GameplayPlayerHud />}
      <PlayerTouchDirectionalPad
        gameAppearance={gameTouchControls}
        showJump={showJumpControl}
        forceVisible={forceTouchControls}
      />
    </div>
  )
}
