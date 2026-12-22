"use client"

import type {
  ShowcaseCameraId,
  ShowcaseLightingPreset,
  ShowcaseSceneBounds,
} from "@assets/showcase"
import {
  ENVIRONMENT_DAYTIME_DEFAULT,
  ENVIRONMENT_LIGHTING_DAYTIME_DEFAULT,
} from "@modules/environment"
import {
  SCENE_ISOMETRIC_CAMERA,
  SCENE_RENDERING_CONFIGURATION,
  SCENE_VIEW_ZOOM,
  SceneGroundGrid,
  SceneRenderSettings,
  sceneComputeIsometricCameraPosition,
  sceneFitOrthographicFrustum,
  sceneResolveViewFrustumHeightMeters,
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
          SCENE_ISOMETRIC_CAMERA.distanceMeters,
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
    camera.zoom = 1
    sceneFitOrthographicFrustum(
      camera,
      size.width / Math.max(size.height, 1),
      sceneResolveViewFrustumHeightMeters(
        zoom,
        SCENE_ISOMETRIC_CAMERA.frustumHeightMeters
      )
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
  const [zoom, setZoom] = useState<number>(SCENE_VIEW_ZOOM.default)
  useEffect(() => {
    if (resetVersion > 0) setZoom(SCENE_VIEW_ZOOM.default)
  }, [resetVersion])
  const gridSpanMeters = gridSize * VOXEL_UNIT.tileSizeMeters

  const handleWheel = useCallback((event: WheelEvent) => {
    event.preventDefault()
    setZoom((value) =>
      Math.min(
        SCENE_VIEW_ZOOM.max,
        Math.max(SCENE_VIEW_ZOOM.min, value * Math.exp(-event.deltaY * 0.001))
      )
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
    setZoom(SCENE_VIEW_ZOOM.default)
    onResetCamera()
  }, [onResetCamera])

  const fitAsset = useCallback(() => {
    const span = bounds
      ? Math.max(bounds.spanX, bounds.spanY, bounds.spanZ) *
        VOXEL_UNIT.tileSizeMeters
      : 1
    setZoom(
      Math.max(
        0.25,
        Math.min(
          10,
          SCENE_ISOMETRIC_CAMERA.frustumHeightMeters / Math.max(span * 2.4, 5)
        )
      )
    )
  }, [bounds])

  return (
    <div
      ref={containerRef}
      className="bg-muted/30 relative min-h-80 w-full flex-1 overflow-hidden rounded-lg border"
    >
      <Canvas
        orthographic
        camera={{
          near: SCENE_ISOMETRIC_CAMERA.near,
          far: SCENE_ISOMETRIC_CAMERA.far,
          zoom: 1,
        }}
        dpr={[1, SCENE_RENDERING_CONFIGURATION.pixelRatioCap]}
        gl={{ antialias: SCENE_RENDERING_CONFIGURATION.antialias }}
      >
        <SceneRenderSettings />
        <color attach="background" args={[lighting.backgroundColor]} />
        <ShowcaseCameraRig bounds={bounds} cameraMode={camera} zoom={zoom} />
        <ambientLight
          color={lighting.ambientColor}
          intensity={lighting.ambientIntensity}
        />
        <directionalLight
          color={lighting.directionalColor}
          intensity={lighting.directionalIntensity}
          position={
            lighting.id === "daylight"
              ? [...ENVIRONMENT_LIGHTING_DAYTIME_DEFAULT.directional.position]
              : [...lighting.directionalPosition]
          }
        />
        {showGrid ? (
          <SceneGroundGrid
            color={ENVIRONMENT_DAYTIME_DEFAULT.tokens.grid}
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
        <span className="rounded-md bg-black/60 px-2 py-1 text-white">
          1 m voxel · {Math.round((zoom / SCENE_VIEW_ZOOM.default) * 100)}% game
          zoom
        </span>
        <ViewportControls
          resetZoom={resetZoom}
          onFit={fitAsset}
          onFullscreen={toggleFullscreen}
        />
      </div>
    </div>
  )
}

function ViewportControls({
  resetZoom,
  onFit,
  onFullscreen,
}: Readonly<{
  resetZoom: () => void
  onFit: () => void
  onFullscreen: () => void
}>): ReactNode {
  return (
    <div className="pointer-events-auto flex gap-1">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 bg-black/60 px-2 text-white hover:bg-white/15 hover:text-white"
        onClick={resetZoom}
      >
        <RotateCcw className="size-3.5" />
        Game scale
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 bg-black/60 px-2 text-white hover:bg-white/15 hover:text-white"
        onClick={onFit}
      >
        Fit asset
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 bg-black/60 px-2 text-white hover:bg-white/15 hover:text-white"
        aria-label="Toggle fullscreen"
        onClick={onFullscreen}
      >
        <Maximize2 className="size-3.5" />
      </Button>
    </div>
  )
}
