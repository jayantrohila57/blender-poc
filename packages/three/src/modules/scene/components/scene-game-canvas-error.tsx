"use client"

import {
  SCENE_CANVAS_ROOT_ID,
  sceneResolveErrorShellStyle,
} from "@workspace/three/modules/scene/scene.constants"
import type {
  SceneCanvasError,
  SceneCanvasPlacement,
} from "@workspace/three/modules/scene/scene.types"

type SceneGameCanvasErrorProps = Readonly<{
  error: SceneCanvasError
  onRetry?: () => void
  placement?: SceneCanvasPlacement
}>

export function SceneGameCanvasError({
  error,
  onRetry,
  placement = "viewport",
}: SceneGameCanvasErrorProps) {
  return (
    <div
      id={SCENE_CANVAS_ROOT_ID}
      style={sceneResolveErrorShellStyle(placement)}
      role="alert"
      aria-live="assertive"
    >
      <div>
        <p style={{ margin: 0, fontSize: "1rem", fontWeight: 500 }}>
          Could not load the 3D canvas
        </p>
        <p
          style={{
            margin: "0.5rem 0 0",
            fontSize: "0.875rem",
            color: "var(--muted-foreground)",
          }}
        >
          {error.message}
        </p>
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            style={{
              marginTop: "1rem",
              padding: "0.5rem 1rem",
              borderRadius: "0.5rem",
              border: "1px solid var(--border)",
              background: "var(--muted)",
              cursor: "pointer",
            }}
          >
            Retry
          </button>
        ) : null}
      </div>
    </div>
  )
}
