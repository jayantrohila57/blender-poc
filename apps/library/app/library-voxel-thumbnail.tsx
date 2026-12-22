"use client"

import {
  assetCaseBuildVolume,
  assetCaseById,
  assetCaseId,
  SHOWCASE_LIGHTING_PRESETS,
  showcaseBuildRenderState,
  showcaseDefinitionByAssetId,
  showcaseResolveSelection,
} from "@assets/showcase"
import {
  ENVIRONMENT_DAYTIME_DEFAULT,
  ENVIRONMENT_LIGHTING_DAYTIME_DEFAULT,
} from "@modules/environment"
import {
  SCENE_ISOMETRIC_CAMERA,
  SCENE_RENDERING_CONFIGURATION,
  sceneApplyRenderSettings,
  sceneComputeIsometricCameraPosition,
  sceneCreateVoxelGeometry,
  sceneCreateVoxelMaterial,
  sceneFitOrthographicFrustum,
} from "@modules/scene"
import { VOXEL_UNIT } from "@modules/voxel"
import {
  AmbientLight,
  Color,
  DirectionalLight,
  GridHelper,
  Mesh,
  OrthographicCamera,
  Scene,
  WebGLRenderer,
} from "@workspace/three"
import { useEffect, useRef, useState } from "react"

const cache = new Map<string, string>()
const thumbnailWidth = 320
const thumbnailHeight = 200
let renderer: WebGLRenderer | undefined

function getRenderer(): WebGLRenderer {
  if (!renderer) {
    renderer = new WebGLRenderer({
      antialias: SCENE_RENDERING_CONFIGURATION.antialias,
      preserveDrawingBuffer: true,
    })
    sceneApplyRenderSettings(renderer)
    // Thumbnails have an explicit output resolution; don't scale per screen.
    renderer.setPixelRatio(1)
    renderer.setSize(thumbnailWidth, thumbnailHeight)
    window.addEventListener(
      "pagehide",
      () => {
        renderer?.dispose()
        renderer = undefined
      },
      { once: true }
    )
  }
  return renderer
}

/** Snapshot the registered default case using actual production voxel buffers. */
function thumbnail(assetId: string): string | undefined {
  const definition = showcaseDefinitionByAssetId(assetId)
  if (!definition) return undefined

  const selection = showcaseResolveSelection(definition, {}, {})
  const caseId = assetCaseId(assetId, selection.mode, selection.variant)
  const cached = cache.get(caseId)
  if (cached) return cached
  const assetCase = assetCaseById(caseId)
  if (!assetCase) return undefined
  const { batches, bounds } = showcaseBuildRenderState(
    assetCaseBuildVolume(assetCase)
  )
  if (!bounds || batches.length === 0) return undefined

  const gl = getRenderer()
  const scene = new Scene()
  const lighting = SHOWCASE_LIGHTING_PRESETS[selection.configuration.lighting]
  scene.background = new Color(lighting.backgroundColor)
  const camera = new OrthographicCamera(
    -1,
    1,
    1,
    -1,
    SCENE_ISOMETRIC_CAMERA.near,
    SCENE_ISOMETRIC_CAMERA.far
  )
  const offset = sceneComputeIsometricCameraPosition(
    SCENE_ISOMETRIC_CAMERA.distanceMeters,
    SCENE_ISOMETRIC_CAMERA.horizontalAngleRadians,
    SCENE_ISOMETRIC_CAMERA.elevationRadians
  )
  camera.position.set(
    bounds.centerX + offset[0],
    bounds.centerY + offset[1],
    bounds.centerZ + offset[2]
  )
  camera.lookAt(bounds.centerX, bounds.centerY, bounds.centerZ)
  // Fit each registered case into the fixed card without changing world scale.
  const diagonal =
    Math.hypot(bounds.spanX, bounds.spanY, bounds.spanZ) *
    VOXEL_UNIT.tileSizeMeters
  sceneFitOrthographicFrustum(
    camera,
    thumbnailWidth / thumbnailHeight,
    diagonal * 1.35
  )

  scene.add(new AmbientLight(lighting.ambientColor, lighting.ambientIntensity))
  const light = new DirectionalLight(
    lighting.directionalColor,
    lighting.directionalIntensity
  )
  light.position.set(
    ...(lighting.id === "daylight"
      ? ENVIRONMENT_LIGHTING_DAYTIME_DEFAULT.directional.position
      : lighting.directionalPosition)
  )
  scene.add(light)

  // Each temporary Three resource belongs to this one snapshot.
  const disposables: Array<{ dispose(): void }> = []
  try {
    if (selection.configuration.showGrid) {
      const divisions = selection.configuration.gridSize
      const grid = new GridHelper(
        divisions * VOXEL_UNIT.tileSizeMeters,
        divisions,
        ENVIRONMENT_DAYTIME_DEFAULT.tokens.grid,
        ENVIRONMENT_DAYTIME_DEFAULT.tokens.grid
      )
      grid.position.y = bounds.minCellY * VOXEL_UNIT.tileSizeMeters
      disposables.push(grid.geometry)
      if (Array.isArray(grid.material)) disposables.push(...grid.material)
      else disposables.push(grid.material)
      scene.add(grid)
    }
    for (const batch of batches) {
      const material = sceneCreateVoxelMaterial(
        batch.appearance.color,
        batch.appearance.opacity
      )
      disposables.push(material)
      for (const chunk of batch.meshes) {
        const geometry = sceneCreateVoxelGeometry(chunk)
        disposables.push(geometry)
        const mesh = new Mesh(geometry, material)
        scene.add(mesh)
      }
    }
    gl.render(scene, camera)
    const image = gl.domElement.toDataURL("image/png")
    cache.set(caseId, image)
    return image
  } finally {
    for (const resource of disposables) resource.dispose()
    scene.clear()
  }
}

export function LibraryVoxelThumbnail({
  assetId,
  color,
  opacity,
}: Readonly<{
  assetId: string
  color: string
  opacity: number
}>) {
  const container = useRef<HTMLDivElement>(null)
  const [rendered, setRendered] = useState<{
    assetId: string
    image?: string
  }>()
  useEffect(() => {
    const element = container.current
    if (!element) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        try {
          setRendered({ assetId, image: thumbnail(assetId) })
        } catch {
          setRendered({ assetId })
        }
        observer.disconnect()
      },
      { rootMargin: "200px" }
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [assetId])

  const image = rendered?.assetId === assetId ? rendered.image : undefined
  return (
    <div
      ref={container}
      className="relative flex size-full items-center justify-center"
      aria-hidden="true"
    >
      {image ? (
        <div
          className="size-full bg-cover bg-center"
          style={{ backgroundImage: `url(${image})` }}
        />
      ) : (
        // Material-only entries and WebGL-disabled devices get a true swatch,
        // not a fabricated voxel mesh.
        <div
          className="size-12 rounded-md border"
          style={{ backgroundColor: color, opacity }}
        />
      )}
    </div>
  )
}
