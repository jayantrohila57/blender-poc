"use client"

import { SceneCanvasShellFallback } from "@workspace/three/modules/scene/components/scene-canvas-shell-fallback"
import { SceneErrorBoundary } from "@workspace/three/modules/scene/components/scene-error-boundary"
import { SceneGameCanvasBoundaryFallback } from "@workspace/three/modules/scene/components/scene-game-canvas-boundary-fallback"
import { useSceneCanvasViewState } from "@workspace/three/modules/scene/hooks/scene-use-canvas-view-state"
import type { SceneCanvasError } from "@workspace/three/modules/scene/scene.types"
import { lazy, Suspense } from "react"

const SceneGameCanvasSkeleton = lazy(() =>
  import(
    "@workspace/three/modules/scene/components/scene-game-canvas-skeleton"
  ).then((module) => ({ default: module.SceneGameCanvasSkeleton }))
)

const SceneGameCanvasView = lazy(() =>
  import(
    "@workspace/three/modules/scene/components/scene-game-canvas-view"
  ).then((module) => ({ default: module.SceneGameCanvasView }))
)

function renderSceneCanvasBoundaryFallback(
  error: SceneCanvasError,
  reset: () => void
) {
  return <SceneGameCanvasBoundaryFallback error={error} reset={reset} />
}

export function SceneGameCanvas() {
  const viewState = useSceneCanvasViewState()

  if (viewState.status !== "ready") {
    return (
      <Suspense fallback={<SceneCanvasShellFallback />}>
        <SceneGameCanvasSkeleton />
      </Suspense>
    )
  }

  return (
    <SceneErrorBoundary fallback={renderSceneCanvasBoundaryFallback}>
      <Suspense fallback={<SceneCanvasShellFallback />}>
        <SceneGameCanvasView theme={viewState.theme} />
      </Suspense>
    </SceneErrorBoundary>
  )
}

/** @deprecated Use `SceneGameCanvas` */
export const GameCanvas = SceneGameCanvas
