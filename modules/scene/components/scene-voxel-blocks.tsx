"use client"

import { useEnvironmentLevelBiome } from "@modules/environment"
import {
  gameplayGroundFeatureTiles,
  useGameplayGroundFeatures,
} from "@modules/gameplay"
import { useSceneWorldVoxelSync } from "@modules/scene/components/scene-world-voxel-sync-provider"
import {
  sceneCaveIsRock,
  sceneCaveTint,
  sceneCreateCaveGeometry,
  sceneCreateCaveSurface,
} from "@modules/scene/utils/scene-cave-rock"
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
  cave,
  springs,
}: Readonly<{
  mesh: SceneChunkMesh
  material: MeshLambertMaterial
  cave: boolean
  springs: ReadonlySet<string>
}>) {
  const geometry = useMemo(
    () =>
      cave
        ? sceneCreateCaveGeometry(
            mesh,
            sceneCaveIsRock(mesh.appearance.materialId) ||
              mesh.appearance.materialId === "voxel-glass",
            springs
          )
        : sceneCreateVoxelGeometry(mesh, springs),
    [mesh, cave, springs]
  )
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
  springs,
}: Readonly<{ batch: SceneChunkMaterialGroup; springs: ReadonlySet<string> }>) {
  const { color, opacity, materialId } = batch.appearance
  const underground = useEnvironmentLevelBiome((s) => s.biome === "caves")
  const cave = underground && Boolean(sceneCaveTint(materialId))
  const crystal = underground && materialId === "voxel-glass"
  const surface = useMemo(
    () =>
      cave
        ? sceneCreateCaveSurface(materialId)
        : sceneCreateVoxelSurface(materialId),
    [materialId, cave]
  )
  useEffect(() => () => surface?.dispose(), [surface])
  const material = useMemo(() => {
    const material = sceneCreateVoxelMaterial(
      cave ? (sceneCaveTint(materialId) ?? color) : color,
      crystal ? 0.72 : opacity
    )
    material.map = surface
    material.vertexColors = cave || crystal
    if (crystal) {
      material.emissive.set("#376d88")
      material.emissiveIntensity = 0.22
    }
    return material
  }, [color, opacity, surface, cave, crystal, materialId])
  useEffect(() => () => material.dispose(), [material])

  return (
    <>
      {batch.meshes.map((mesh) => (
        <SceneVoxelChunkMesh
          key={mesh.chunkKey}
          mesh={mesh}
          material={material}
          cave={cave || crystal}
          springs={springs}
        />
      ))}
    </>
  )
}

export function SceneVoxelBlocks() {
  const { batches } = useSceneWorldVoxelSync()
  const features = useGameplayGroundFeatures((s) => s.features)
  const springs = useMemo(
    () =>
      new Set(
        features
          .filter((feature) => feature.kind === "checkpoint")
          .flatMap(gameplayGroundFeatureTiles)
          .map((tile) => `${tile.tileX},${tile.tileZ}`)
      ),
    [features]
  )

  return (
    <>
      {batches.map((batch) => (
        <SceneVoxelMaterialGroup
          batch={batch}
          springs={springs}
          key={batch.appearance.batchKey}
        />
      ))}
    </>
  )
}
