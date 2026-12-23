"use client"

import type { AssetVoxelPreviewSpec } from "@assets/catalogue"
import { Grid, OrbitControls } from "@workspace/three"
import type { LibraryPreviewSceneOptions } from "@/lib/library-preview.types"
import { LibraryVoxelCube } from "./library-voxel-cube"

type LibraryPreviewSceneProps = Readonly<{
  voxelPreview: AssetVoxelPreviewSpec
  opacity: number
  options: LibraryPreviewSceneOptions
  compact?: boolean
  controlsKey: number
}>

export function LibraryPreviewScene({
  voxelPreview,
  opacity,
  options,
  compact = false,
  controlsKey,
}: LibraryPreviewSceneProps) {
  return (
    <>
      <ambientLight intensity={0.65} />
      <directionalLight intensity={0.85} position={[4, 6, 3]} />
      {options.showGrid ? (
        <Grid
          args={[8, 8]}
          cellSize={voxelPreview.footprintMeters}
          sectionSize={voxelPreview.footprintMeters * 4}
          fadeDistance={24}
          position={[0, 0, 0]}
        />
      ) : null}
      <LibraryVoxelCube spec={voxelPreview} opacity={opacity} />
      <OrbitControls
        key={controlsKey}
        makeDefault
        enablePan={!compact}
        enableZoom={!compact}
        enableRotate={!compact}
        autoRotate={options.autoRotate}
        autoRotateSpeed={1.2}
        minPolarAngle={0.2}
        maxPolarAngle={Math.PI / 2 - 0.05}
        target={[0, voxelPreview.centerHeightMeters, 0]}
      />
    </>
  )
}
