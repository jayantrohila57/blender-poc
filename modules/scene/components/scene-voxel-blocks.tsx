"use client"

import { useSceneWorldVoxelSync } from "@modules/scene/components/scene-world-voxel-sync-provider"
import type {
  SceneChunkMaterialGroup,
  SceneChunkMesh,
} from "@modules/scene/utils/scene-chunk.types"
import {
  sceneCreateVoxelGeometry,
  sceneCreateVoxelMaterial,
} from "@modules/scene/utils/scene-voxel-rendering"
import { sceneCreateVoxelSurface } from "@modules/scene/utils/scene-voxel-surface"
import type { MeshLambertMaterial } from "@workspace/three"
import { memo, useEffect, useMemo } from "react"

const SceneVoxelChunkMesh = memo(function SceneVoxelChunkMesh({
  mesh,
  material,
}: Readonly<{ mesh: SceneChunkMesh; material: MeshLambertMaterial }>) {
  const geometry = useMemo(() => sceneCreateVoxelGeometry(mesh), [mesh])
  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <mesh
      name={mesh.name}
      geometry={geometry}
      material={material}
      castShadow={!material.transparent}
      receiveShadow
      renderOrder={1}
      userData={{
        voxelChunk: true,
        chunkKey: mesh.chunkKey,
        revision: mesh.revision,
        materialId: mesh.appearance.materialId,
      }}
    />
  )
})

function SceneVoxelMaterialGroup({
  batch,
}: Readonly<{ batch: SceneChunkMaterialGroup }>) {
  const { color, opacity, materialId } = batch.appearance
  const surface = useMemo(
    () => sceneCreateVoxelSurface(materialId),
    [materialId]
  )
  useEffect(() => () => surface?.dispose(), [surface])
  const material = useMemo(() => {
    const material = sceneCreateVoxelMaterial(color, opacity)
    material.map = surface
    return material
  }, [color, opacity, surface])
  useEffect(() => () => material.dispose(), [material])

  return (
    <>
      {batch.meshes.map((mesh) => (
        <SceneVoxelChunkMesh
          key={mesh.chunkKey}
          mesh={mesh}
          material={material}
        />
      ))}
    </>
  )
}

export function SceneVoxelBlocks() {
  const { batches } = useSceneWorldVoxelSync()

  return (
    <>
      {batches.map((batch) => (
        <SceneVoxelMaterialGroup
          batch={batch}
          key={batch.appearance.batchKey}
        />
      ))}
    </>
  )
}
