"use client"

import {
  SCENE_ISOMETRIC_CAMERA,
  sceneComputeIsometricCameraPosition,
} from "@modules/scene"
import { VOXEL_UNIT } from "@modules/voxel"
import {
  ACESFilmicToneMapping,
  AmbientLight,
  BoxGeometry,
  DirectionalLight,
  GridHelper,
  Mesh,
  MeshLambertMaterial,
  OrthographicCamera,
  Scene,
  WebGLRenderer,
} from "@workspace/three"
import { useEffect, useRef, useState } from "react"

const cache = new Map<string, string>()
let renderer: WebGLRenderer | undefined

function thumbnail(color: string, opacity: number): string {
  const key = `${color}:${opacity}`
  const cached = cache.get(key)
  if (cached) return cached
  if (!renderer) {
    renderer = new WebGLRenderer({
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
    })
    renderer.toneMapping = ACESFilmicToneMapping
    renderer.setPixelRatio(1)
    renderer.setSize(320, 200)
    window.addEventListener(
      "pagehide",
      () => {
        renderer?.dispose()
        renderer = undefined
      },
      { once: true }
    )
  }
  const scene = new Scene()
  const camera = new OrthographicCamera(
    -160 / 70,
    160 / 70,
    100 / 70,
    -100 / 70,
    0.1,
    1000
  )
  camera.position.set(
    ...sceneComputeIsometricCameraPosition(
      10,
      SCENE_ISOMETRIC_CAMERA.horizontalAngleRadians,
      SCENE_ISOMETRIC_CAMERA.elevationRadians
    )
  )
  camera.lookAt(0, VOXEL_UNIT.tileSizeMeters / 2, 0)
  scene.add(new AmbientLight(0xffffff, 1.2))
  const light = new DirectionalLight(0xffffff, 2)
  light.position.set(8, 12, 5)
  scene.add(light)
  const grid = new GridHelper(
    256 * VOXEL_UNIT.tileSizeMeters,
    256,
    "#777777",
    "#777777"
  )
  grid.renderOrder = 1
  scene.add(grid)
  const geometry = new BoxGeometry(
    VOXEL_UNIT.tileSizeMeters,
    VOXEL_UNIT.tileSizeMeters,
    VOXEL_UNIT.tileSizeMeters
  )
  const material = new MeshLambertMaterial({
    color,
    opacity,
    transparent: opacity < 1,
  })
  const cube = new Mesh(geometry, material)
  cube.position.y = VOXEL_UNIT.tileSizeMeters / 2
  scene.add(cube)
  renderer.render(scene, camera)
  const image = renderer.domElement.toDataURL("image/png")
  geometry.dispose()
  material.dispose()
  grid.geometry.dispose()
  const gridMaterials = Array.isArray(grid.material)
    ? grid.material
    : [grid.material]
  gridMaterials.forEach((item) => {
    item.dispose()
  })
  cache.set(key, image)
  return image
}

export function LibraryVoxelThumbnail({
  color,
  opacity,
}: {
  color: string
  opacity: number
}) {
  const container = useRef<HTMLDivElement>(null)
  const [image, setImage] = useState<string>()
  useEffect(() => {
    const element = container.current
    if (!element) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        try {
          setImage(thumbnail(color, opacity))
        } catch {
          setImage(undefined)
        }
        observer.disconnect()
      },
      { rootMargin: "200px" }
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [color, opacity])
  return (
    <div ref={container} className="relative size-full" aria-hidden="true">
      {image ? (
        <div
          className="size-full bg-cover bg-center"
          style={{ backgroundImage: `url(${image})` }}
        />
      ) : (
        <div className="absolute inset-0" />
      )}
    </div>
  )
}
