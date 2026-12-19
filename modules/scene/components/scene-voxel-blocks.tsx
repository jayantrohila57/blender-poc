"use client"

import { useSceneWorldVoxelSync } from "@modules/scene/components/scene-world-voxel-sync-provider"
import type {
  SceneChunkMaterialGroup,
  SceneChunkMesh,
} from "@modules/scene/utils/scene-chunk.types"
import {
  BufferAttribute,
  BufferGeometry,
  MeshLambertMaterial,
} from "@workspace/three"
import { memo, useEffect, useMemo } from "react"

const SceneVoxelChunkMesh = memo(function SceneVoxelChunkMesh({
  mesh,
  material,
}: Readonly<{ mesh: SceneChunkMesh; material: MeshLambertMaterial }>) {
  const geometry = useMemo(() => {
    const result = new BufferGeometry()
    result.name = mesh.name
    result.setAttribute("position", new BufferAttribute(mesh.positions, 3))
    result.setAttribute("normal", new BufferAttribute(mesh.normals, 3))
    result.setIndex(new BufferAttribute(mesh.indices, 1))
    return result
  }, [mesh])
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
  const { color, opacity } = batch.appearance
  const material = useMemo(
    () =>
      new MeshLambertMaterial({
        color,
        opacity,
        transparent: opacity < 1,
        depthWrite: opacity >= 1,
      }),
    [color, opacity]
  )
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
