"use client"

import { useSceneWorldSession } from "@modules/scene/components/scene-world-rig"
import { SCENE_CANVAS_ROOT_ID } from "@modules/scene/scene.constants"
import type { SceneWorldVoxelRenderState } from "@modules/scene/utils/scene-build-world-voxel-render-state"
import { sceneSubscribeWorldVoxelRenderState } from "@modules/scene/utils/scene-subscribe-world-voxel-render-state"
import type { WorldVoxelInstanceBatch } from "@modules/world/world-voxel-render.types"
import { BoxGeometry, Matrix4, MeshLambertMaterial } from "@workspace/three"
import type { InstancedMesh } from "@workspace/three"
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"

const SHARED_UNIT_BOX = /*#__PURE__*/ new BoxGeometry(1, 1, 1)
const matrixScratch = new Matrix4()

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

const EMPTY_RENDER_STATE: SceneWorldVoxelRenderState = {
  revision: 0,
  batches: [],
  instanceCount: 0,
  drawCallCount: 0,
}

export function SceneVoxelBlocks() {
  const session = useSceneWorldSession()
  const [renderState, setRenderState] =
    useState<SceneWorldVoxelRenderState>(EMPTY_RENDER_STATE)

  useEffect(() => {
    return sceneSubscribeWorldVoxelRenderState(session, setRenderState)
  }, [session])

  useEffect(() => {
    const canvasRoot = document.getElementById(SCENE_CANVAS_ROOT_ID)
    if (!canvasRoot) {
      return
    }

    if (renderState.instanceCount > 0) {
      canvasRoot.setAttribute("data-test-voxel-mesh-ready", "true")
      canvasRoot.setAttribute(
        "data-test-voxel-instance-count",
        String(renderState.instanceCount)
      )
      canvasRoot.setAttribute(
        "data-test-voxel-draw-calls",
        String(renderState.drawCallCount)
      )
    } else {
      canvasRoot.removeAttribute("data-test-voxel-mesh-ready")
      canvasRoot.removeAttribute("data-test-voxel-instance-count")
      canvasRoot.removeAttribute("data-test-voxel-draw-calls")
    }

    return () => {
      canvasRoot.removeAttribute("data-test-voxel-mesh-ready")
      canvasRoot.removeAttribute("data-test-voxel-instance-count")
      canvasRoot.removeAttribute("data-test-voxel-draw-calls")
    }
  }, [renderState])

  return (
    <>
      {renderState.batches.map((batch) => (
        <SceneVoxelInstanceBatch batch={batch} key={batch.batchKey} />
      ))}
    </>
  )
}