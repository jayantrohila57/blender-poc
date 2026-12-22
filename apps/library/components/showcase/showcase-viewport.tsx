"use client"

import type {
  ShowcaseCameraId,
  ShowcaseLightingPreset,
  ShowcaseSceneBounds,
} from "@assets/showcase"
import {
  SCENE_ISOMETRIC_CAMERA,
  SceneGroundGrid,
  sceneComputeIsometricCameraPosition,
  sceneFitOrthographicFrustum,
} from "@modules/scene"
import type { SceneChunkMaterialGroup } from "@modules/scene/utils/scene-chunk.types"
import type { VoxelMaterialId } from "@modules/voxel"
import { VOXEL_UNIT } from "@modules/voxel"
import type { OrthographicCamera } from "@workspace/three"
import { Canvas, useThree } from "@workspace/three"
import { Button } from "@workspace/ui/components/button"
import { Maximize2, RotateCcw } from "lucide-react"
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react"
import { ShowcaseVoxelMeshes } from "./showcase-voxel-meshes"

type ShowcaseViewportProps = Readonly<{
  batches: readonly SceneChunkMaterialGroup[]
  bounds: ShowcaseSceneBounds | null
  camera: ShowcaseCameraId
  lighting: ShowcaseLightingPreset
  showGrid: boolean
  gridSize: number
  opacityMultiplier: number
  selectedMaterialId: VoxelMaterialId
  onResetCamera: () => void
  resetVersion: number
}>

function ShowcaseCameraRig({
  bounds,
  cameraMode,
  zoom,
}: Readonly<{
  bounds: ShowcaseSceneBounds | null
  cameraMode: ShowcaseCameraId
  zoom: number
}>) {
  const camera = useThree((state) => state.camera as OrthographicCamera)
  const size = useThree((state) => state.size)

  useEffect(() => {
    const targetX = bounds?.centerX ?? 0
    const targetY = bounds?.centerY ?? VOXEL_UNIT.tileSizeMeters / 2
    const targetZ = bounds?.centerZ ?? 0
    const span = bounds
      ? Math.max(bounds.spanX, bounds.spanY, bounds.spanZ) *
        VOXEL_UNIT.tileSizeMeters
      : VOXEL_UNIT.tileSizeMeters * 4

    let position: [number, number, number]
    switch (cameraMode) {
      case "top":
        position = [targetX, targetY + span * 3, targetZ]
        break
      case "front":
        position = [targetX, targetY, targetZ + span * 3]
        break
      case "side":
        position = [targetX + span * 3, targetY, targetZ]
        break
      default:
        position = sceneComputeIsometricCameraPosition(
          span * 1.75,
          SCENE_ISOMETRIC_CAMERA.horizontalAngleRadians,
          SCENE_ISOMETRIC_CAMERA.elevationRadians
        )
        position = [
          targetX + position[0],
          targetY + position[1],
          targetZ + position[2],
        ]
    }

    camera.up.set(
      0,
      cameraMode === "top" ? 0 : 1,
      cameraMode === "top" ? -1 : 0
    )
    camera.position.set(...position)
    camera.lookAt(targetX, targetY, targetZ)
    camera.zoom = zoom
    sceneFitOrthographicFrustum(
      camera,
      size.width / Math.max(size.height, 1),
      Math.max(span * 2.4, VOXEL_UNIT.tileSizeMeters * 6)
    )
    camera.updateProjectionMatrix()
  }, [bounds, camera, cameraMode, size.height, size.width, zoom])

  return null
}

export function ShowcaseViewport({
  batches,
  bounds,
  camera,
  lighting,
  showGrid,
  gridSize,
  opacityMultiplier,
  selectedMaterialId,
  onResetCamera,
  resetVersion,
}: ShowcaseViewportProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(1)
  useEffect(() => {
    if (resetVersion > 0) setZoom(1)
  }, [resetVersion])
  const gridSpanMeters = gridSize * VOXEL_UNIT.tileSizeMeters

  const handleWheel = useCallback((event: WheelEvent) => {
    event.preventDefault()
    setZoom((value) =>
      Math.min(4, Math.max(0.4, value * Math.exp(-event.deltaY * 0.001)))
    )
  }, [])

  useEffect(() => {
    const element = containerRef.current
    if (!element) return
    element.addEventListener("wheel", handleWheel, { passive: false })
    return () => element.removeEventListener("wheel", handleWheel)
  }, [handleWheel])

  const toggleFullscreen = useCallback(() => {
    const element = containerRef.current
    if (!element) return
    if (document.fullscreenElement) {
      void document.exitFullscreen()
      return
    }
    void element.requestFullscreen()
  }, [])

  const resetZoom = useCallback(() => {
    setZoom(1)
    onResetCamera()
  }, [onResetCamera])

  return (
    <div
      ref={containerRef}
      className="bg-muted/30 relative aspect-square w-full max-w-3xl overflow-hidden rounded-lg border"
    >
      <Canvas
        orthographic
        camera={{ near: 0.1, far: 2000, zoom: 1 }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={[lighting.backgroundColor]} />
        <ShowcaseCameraRig bounds={bounds} cameraMode={camera} zoom={zoom} />
        <ambientLight
          color={lighting.ambientColor}
          intensity={lighting.ambientIntensity}
        />
        <directionalLight
          color={lighting.directionalColor}
          intensity={lighting.directionalIntensity}
          position={[...lighting.directionalPosition]}
        />
        {showGrid ? (
          <SceneGroundGrid
            color="#777777"
            sizeMeters={gridSpanMeters}
            elevationMeters={
              bounds ? bounds.minCellY * VOXEL_UNIT.tileSizeMeters : 0
            }
          />
        ) : null}
        <ShowcaseVoxelMeshes
          batches={batches}
          opacityMultiplier={opacityMultiplier}
          selectedMaterialId={selectedMaterialId}
        />
      </Canvas>
      <div className="text-muted-foreground pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between px-3 py-2 text-xs">
        <span>1 m voxel scale</span>
        <ViewportControls
          resetZoom={resetZoom}
          onFullscreen={toggleFullscreen}
        />
      </div>
    </div>
  )
}

function ViewportControls({
  resetZoom,
  onFullscreen,
}: Readonly<{
  resetZoom: () => void
  onFullscreen: () => void
}>): ReactNode {
  return (
    <div className="pointer-events-auto flex gap-1">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 px-2"
        onClick={resetZoom}
      >
        <RotateCcw className="size-3.5" />
        Reset camera
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 px-2"
        aria-label="Toggle fullscreen"
        onClick={onFullscreen}
      >
        <Maximize2 className="size-3.5" />
      </Button>
    </div>
  )
}
