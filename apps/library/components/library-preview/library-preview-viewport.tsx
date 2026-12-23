"use client"

import type { AssetVoxelPreviewSpec } from "@assets/catalogue"
import { LibraryPreviewToolbar } from "@features/library"
import { Canvas } from "@workspace/three"
import { cn } from "@workspace/ui/lib/utils"
import dynamic from "next/dynamic"
import { Suspense, useMemo, useState } from "react"
import {
  LIBRARY_PREVIEW_DEFAULT_SCENE,
  type LibraryPreviewSceneOptions,
} from "@/lib/library-preview.types"
import { LibraryPreviewLazyMount } from "./library-preview-lazy-mount"

const LibraryPreviewScene = dynamic(
  () =>
    import("./library-preview-scene").then((module) => ({
      default: module.LibraryPreviewScene,
    })),
  { ssr: false }
)

type LibraryPreviewViewportProps = Readonly<{
  voxelPreview: AssetVoxelPreviewSpec
  opacity: number
  compact?: boolean
  className?: string
  lazy?: boolean
  interactive?: boolean
}>

export function LibraryPreviewViewport({
  voxelPreview,
  opacity,
  compact = false,
  className,
  lazy = false,
  interactive = true,
}: LibraryPreviewViewportProps) {
  const [options, setOptions] = useState<LibraryPreviewSceneOptions>({
    ...LIBRARY_PREVIEW_DEFAULT_SCENE,
    autoRotate: compact,
    showGrid: !compact,
  })
  const [controlsKey, setControlsKey] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)

  const camera = useMemo(
    () =>
      options.orthographic
        ? {
            position: [2.2, 2.4, 2.2] as [number, number, number],
            zoom: 72,
            near: 0.1,
            far: 100,
          }
        : {
            position: [2.4, 2.2, 2.4] as [number, number, number],
            fov: 42,
            near: 0.1,
            far: 100,
          },
    [options.orthographic]
  )

  const canvas = (
    <Canvas
      className="size-full"
      dpr={compact ? [1, 1.5] : [1, 2]}
      frameloop="always"
      gl={{ alpha: true, antialias: !compact }}
      orthographic={options.orthographic}
      camera={camera}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0)
      }}
    >
      <Suspense fallback={null}>
        <LibraryPreviewScene
          voxelPreview={voxelPreview}
          opacity={opacity}
          options={options}
          compact={compact}
          controlsKey={controlsKey}
        />
      </Suspense>
    </Canvas>
  )

  const body = (
    <div
      className={cn(
        "relative size-full min-h-0 overflow-hidden",
        compact && "pointer-events-none",
        options.backgroundClass === "muted" ? "bg-muted/30" : "bg-transparent",
        fullscreen && "bg-background fixed inset-0 z-50",
        className
      )}
    >
      {lazy ? (
        <LibraryPreviewLazyMount>{canvas}</LibraryPreviewLazyMount>
      ) : (
        canvas
      )}
      {interactive && !compact ? (
        <LibraryPreviewToolbar
          state={{
            showGrid: options.showGrid,
            orthographic: options.orthographic,
            fullscreen,
          }}
          onToggleGrid={() =>
            setOptions((previous) => ({
              ...previous,
              showGrid: !previous.showGrid,
            }))
          }
          onToggleProjection={() =>
            setOptions((previous) => ({
              ...previous,
              orthographic: !previous.orthographic,
            }))
          }
          onReset={() => setControlsKey((key) => key + 1)}
          onToggleFullscreen={() => setFullscreen((value) => !value)}
        />
      ) : null}
    </div>
  )

  return body
}
