"use client"

import { SceneCanvasShellFallback } from "@workspace/three/modules/scene/components/scene-canvas-shell-fallback"
import type {
  SceneCanvasError,
  SceneCanvasPlacement,
} from "@workspace/three/modules/scene/scene.types"
import { lazy, Suspense } from "react"

const SceneGameCanvasError = lazy(() =>
  import(
    "@workspace/three/modules/scene/components/scene-game-canvas-error"
  ).then((module) => ({ default: module.SceneGameCanvasError }))
)

type SceneGameCanvasBoundaryFallbackProps = Readonly<{
  error: SceneCanvasError
  reset: () => void
  placement?: SceneCanvasPlacement
}>

export function SceneGameCanvasBoundaryFallback({
  error,
  reset,
  placement = "viewport",
}: SceneGameCanvasBoundaryFallbackProps) {
  return (
    <Suspense fallback={<SceneCanvasShellFallback placement={placement} />}>
      <SceneGameCanvasError
        error={error}
        onRetry={reset}
        placement={placement}
      />
    </Suspense>
  )
}
