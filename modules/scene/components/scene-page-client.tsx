"use client"

import { SceneCanvasShellFallback } from "@workspace/three/modules/scene"
import dynamic from "next/dynamic"

const ScenePageSkeleton = dynamic(
  () =>
    import("@modules/scene").then((module) => ({
      default: module.ScenePageSkeleton,
    })),
  {
    loading: () => <SceneCanvasShellFallback />,
  }
)

const SceneGameCanvas = dynamic(
  () =>
    import("@workspace/three/modules/scene").then((module) => ({
      default: module.SceneGameCanvas,
    })),
  {
    ssr: false,
    loading: () => <ScenePageSkeleton />,
  }
)

export function ScenePageClient() {
  return <SceneGameCanvas />
}
