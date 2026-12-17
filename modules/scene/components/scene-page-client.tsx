"use client"

import { SceneCanvasShellFallback } from "@modules/scene"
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
    import("@modules/scene").then((module) => ({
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
