"use client"

import { useSceneWorldVoxelSync } from "@modules/scene/components/scene-world-voxel-sync-provider"
import { SCENE_CANVAS_ROOT_ID } from "@modules/scene/scene.constants"
import { VOXEL_UNIT } from "@modules/voxel"
import type { WorldVoxelInstanceBatch } from "@modules/world"
import type { InstancedMesh } from "@workspace/three"
import { BoxGeometry, Matrix4, MeshLambertMaterial } from "@workspace/three"
import { useEffect, useLayoutEffect, useMemo, useRef } from "react"

const matrixScratch = new Matrix4()

function createUnitCubeGeometry(): BoxGeometry {
  const footprint = VOXEL_UNIT.cubeFootprintMeters
  return new BoxGeometry(footprint, footprint, footprint)
}

const SHARED_UNIT_BOX = /*#__PURE__*/ createUnitCubeGeometry()

function SceneVoxelInstanceBatch({
  batch,
}: Readonly<{ batch: WorldVoxelInstanceBatch }>) {
  const meshRef = useRef<InstancedMesh>(null)

  const material = useMemo(() => {
    const isTransparent = batch.opacity < 1
    return new MeshLambertMaterial({
      color: batch.color,
      transparent: isTransparent,
      opacity: batch.opacity,
    })
  }, [batch.color, batch.opacity])

  useEffect(() => {
    return () => {
      material.dispose()
    }
  }, [material])

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh || batch.instanceCount === 0) {
      return
    }

    for (let index = 0; index < batch.instanceCount; index += 1) {
      matrixScratch.fromArray(batch.instanceMatrices, index * 16)
      mesh.setMatrixAt(index, matrixScratch)
    }

    mesh.instanceMatrix.needsUpdate = true
    mesh.count = batch.instanceCount
  }, [batch])

  if (batch.instanceCount === 0) {
    return null
  }

  return (
    <instancedMesh
      args={[SHARED_UNIT_BOX, material, batch.instanceCount]}
      frustumCulled={false}
      ref={meshRef}
      renderOrder={1}
    />
  )
}

export function SceneVoxelBlocks() {
  const { batches, drawCallCount, instanceCount, colliderCount, revision } =
    useSceneWorldVoxelSync()

  useEffect(() => {
    const canvasRoot = document.getElementById(SCENE_CANVAS_ROOT_ID)
    if (!canvasRoot) {
      return
    }

    if (instanceCount > 0) {
      canvasRoot.setAttribute("data-test-voxel-mesh-ready", "true")
      canvasRoot.setAttribute(
        "data-test-voxel-instance-count",
        String(instanceCount)
      )
      canvasRoot.setAttribute(
        "data-test-voxel-draw-calls",
        String(drawCallCount)
      )
      canvasRoot.setAttribute(
        "data-test-voxel-collider-count",
        String(colliderCount)
      )
      canvasRoot.setAttribute("data-test-voxel-sync-revision", String(revision))
    } else {
      canvasRoot.removeAttribute("data-test-voxel-mesh-ready")
      canvasRoot.removeAttribute("data-test-voxel-instance-count")
      canvasRoot.removeAttribute("data-test-voxel-draw-calls")
      canvasRoot.removeAttribute("data-test-voxel-collider-count")
      canvasRoot.removeAttribute("data-test-voxel-sync-revision")
    }

    return () => {
      canvasRoot.removeAttribute("data-test-voxel-mesh-ready")
      canvasRoot.removeAttribute("data-test-voxel-instance-count")
      canvasRoot.removeAttribute("data-test-voxel-draw-calls")
      canvasRoot.removeAttribute("data-test-voxel-collider-count")
      canvasRoot.removeAttribute("data-test-voxel-sync-revision")
    }
  }, [colliderCount, drawCallCount, instanceCount, revision])

  return (
    <>
      {batches.map((batch) => (
        <SceneVoxelInstanceBatch batch={batch} key={batch.batchKey} />
      ))}
    </>
  )
}
