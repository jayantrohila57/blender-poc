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

export function ShellSceneInset() {
  return <SceneGameCanvas placement="inset" />
}
