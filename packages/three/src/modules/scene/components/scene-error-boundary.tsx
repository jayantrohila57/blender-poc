"use client"

import type { SceneCanvasError } from "@workspace/three/modules/scene/scene.types"
import { Component, type ErrorInfo, type ReactNode } from "react"

type SceneErrorBoundaryProps = {
  children: ReactNode
  fallback: (error: SceneCanvasError, reset: () => void) => ReactNode
}

type SceneErrorBoundaryState = {
  error: SceneCanvasError | null
}

export class SceneErrorBoundary extends Component<
  SceneErrorBoundaryProps,
  SceneErrorBoundaryState
> {
  state: SceneErrorBoundaryState = { error: null }

  static getDerivedStateFromError(cause: unknown): SceneErrorBoundaryState {
    const message =
      cause instanceof Error ? cause.message : "Unexpected canvas error"
    return { error: { message, code: "SCENE_CANVAS_ERROR" } }
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    if (process.env.NODE_ENV !== "production") {
      console.error("[SceneErrorBoundary]", error, info.componentStack)
    }
  }

  reset = () => {
    this.setState({ error: null })
  }

  render() {
    if (this.state.error) {
      return this.props.fallback(this.state.error, this.reset)
    }

    return this.props.children
  }
}
