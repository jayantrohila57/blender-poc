"use client"

import type { AssetVoxelPreviewSpec } from "@assets/catalogue"

type LibraryVoxelCubeProps = Readonly<{
  spec: AssetVoxelPreviewSpec
  opacity: number
}>

export function LibraryVoxelCube({ spec, opacity }: LibraryVoxelCubeProps) {
  const size = spec.footprintMeters
  return (
    <mesh position={[0, spec.centerHeightMeters, 0]}>
      <boxGeometry args={[size, size, size]} />
      <meshLambertMaterial
        color={spec.color}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </mesh>
  )
}
