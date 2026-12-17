"use client"

import { SceneCanvasShellFallback } from "@workspace/three/modules/scene/components/scene-canvas-shell-fallback"
import { SceneErrorBoundary } from "@workspace/three/modules/scene/components/scene-error-boundary"
import { SceneGameCanvasBoundaryFallback } from "@workspace/three/modules/scene/components/scene-game-canvas-boundary-fallback"
import { useSceneCanvasStorePlacement } from "@workspace/three/modules/scene/hooks/scene-use-canvas-store-sync"
import { useSceneCanvasViewState } from "@workspace/three/modules/scene/hooks/scene-use-canvas-view-state"
import type {
  SceneCanvasError,
  SceneCanvasPlacement,
} from "@workspace/three/modules/scene/scene.types"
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

type SceneGameCanvasProps = Readonly<{
  placement?: SceneCanvasPlacement
}>

function renderSceneCanvasBoundaryFallback(placement: SceneCanvasPlacement) {
  return (error: SceneCanvasError, reset: () => void) => (
    <SceneGameCanvasBoundaryFallback
      error={error}
      placement={placement}
      reset={reset}
    />
  )
}

export function SceneGameCanvas({
  placement = "viewport",
}: SceneGameCanvasProps) {
  useSceneCanvasStorePlacement(placement)
  const viewState = useSceneCanvasViewState()

  if (viewState.status !== "ready") {
    return (
      <Suspense fallback={<SceneCanvasShellFallback placement={placement} />}>
        <SceneGameCanvasSkeleton placement={placement} />
      </Suspense>
    )
  }

  return (
    <SceneErrorBoundary fallback={renderSceneCanvasBoundaryFallback(placement)}>
      <Suspense fallback={<SceneCanvasShellFallback placement={placement} />}>
        <SceneGameCanvasView placement={placement} />
      </Suspense>
    </SceneErrorBoundary>
  )
}

/** @deprecated Use `SceneGameCanvas` */
export const GameCanvas = SceneGameCanvas
