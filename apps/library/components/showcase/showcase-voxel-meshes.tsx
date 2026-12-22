"use client"

import type { SceneChunkMaterialGroup } from "@modules/scene/utils/scene-chunk.types"
import type { VoxelMaterialId } from "@modules/voxel"
import {
  BufferAttribute,
  BufferGeometry,
  MeshLambertMaterial,
} from "@workspace/three"
import { memo, useEffect, useMemo } from "react"

const ShowcaseChunkMesh = memo(function ShowcaseChunkMesh({
  mesh,
  material,
}: Readonly<{
  mesh: SceneChunkMaterialGroup["meshes"][number]
  material: MeshLambertMaterial
}>) {
  const geometry = useMemo(() => {
    const result = new BufferGeometry()
    result.setAttribute("position", new BufferAttribute(mesh.positions, 3))
    result.setAttribute("normal", new BufferAttribute(mesh.normals, 3))
    result.setIndex(new BufferAttribute(mesh.indices, 1))
    return result
  }, [mesh])
  useEffect(() => () => geometry.dispose(), [geometry])

  return <mesh geometry={geometry} material={material} receiveShadow />
})

function ShowcaseMaterialGroup({
  batch,
  opacityMultiplier,
}: Readonly<{
  batch: SceneChunkMaterialGroup
  opacityMultiplier: number
}>) {
  const opacity = Math.min(
    1,
    Math.max(0, batch.appearance.opacity * opacityMultiplier)
  )
  const material = useMemo(
    () =>
      new MeshLambertMaterial({
        color: batch.appearance.color,
        opacity,
        transparent: opacity < 1,
        depthWrite: opacity >= 1,
      }),
    [batch.appearance.color, opacity]
  )
  useEffect(() => () => material.dispose(), [material])

  return (
    <>
      {batch.meshes.map((mesh) => (
        <ShowcaseChunkMesh
          key={mesh.chunkKey}
          mesh={mesh}
          material={material}
        />
      ))}
    </>
  )
}

type ShowcaseVoxelMeshesProps = Readonly<{
  batches: readonly SceneChunkMaterialGroup[]
  opacityMultiplier?: number
  selectedMaterialId: VoxelMaterialId
}>

export function ShowcaseVoxelMeshes({
  batches,
  opacityMultiplier = 1,
  selectedMaterialId,
}: ShowcaseVoxelMeshesProps) {
  return (
    <>
      {batches.map((batch) => (
        <ShowcaseMaterialGroup
          key={batch.appearance.batchKey}
          batch={batch}
          opacityMultiplier={
            batch.appearance.materialId === selectedMaterialId
              ? opacityMultiplier
              : 1
          }
        />
      ))}
    </>
  )
}
