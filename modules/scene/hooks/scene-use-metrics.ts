"use client"

import { useSceneWorldVoxelSync } from "@modules/scene/components/scene-world-voxel-sync-provider"
import {
  type SceneMetrics,
  sceneMetricsInitialState,
  useSceneMetrics,
} from "@modules/scene/stores/scene-metrics"
import { type WorldGameSession, worldPeekGameSession } from "@modules/world"
import {
  useAfterPhysicsStep,
  useBeforePhysicsStep,
  useFrame,
  useRapier,
  useThree,
  webglGpuTimerBegin,
  webglGpuTimerConsume,
  webglGpuTimerEnd,
} from "@workspace/three"
import { useLayoutEffect, useMemo, useRef } from "react"

const SAMPLE_MS = 1000 / 3

function heapUsedBytes() {
  const { memory } = performance as Performance & {
    memory?: { usedJSHeapSize: number }
  }
  return memory && Number.isFinite(memory.usedJSHeapSize)
    ? memory.usedJSHeapSize
    : null
}

function useVoxelMetrics(session: WorldGameSession) {
  const sync = useSceneWorldVoxelSync()
  return useMemo(() => {
    const chunks = session.volume.getChunks()
    let storedVoxels = 0
    let loadedVoxels = 0
    for (const chunk of chunks) {
      storedVoxels += chunk.count
      if (chunk.loaded) loadedVoxels += chunk.count
    }
    return {
      meshMs: sync.meshMs,
      visibleCellCount: sync.visibleCellCount,
      loadedChunks: sync.chunks.size,
      storedChunks: chunks.length,
      loadedVoxels,
      storedVoxels,
    }
  }, [session, sync])
}

function newWindow() {
  return {
    start: null as number | null,
    frames: 0,
    stepStart: null as number | null,
    steps: 0,
    stepTotal: 0,
  }
}

export function SceneMetricsObserver({
  session,
}: Readonly<{ session: WorldGameSession }>) {
  const gl = useThree((state) => state.gl)
  const { world } = useRapier()
  const voxels = useVoxelMetrics(session)
  const timing = useRef(newWindow())
  const published = useRef(false)

  useLayoutEffect(() => {
    webglGpuTimerBegin(gl)
    const canvas = gl.domElement
    function reset() {
      timing.current = newWindow()
      if (published.current) {
        useSceneMetrics.setState(sceneMetricsInitialState(), true)
        published.current = false
      }
    }
    document.addEventListener("visibilitychange", reset)
    canvas.addEventListener("webglcontextlost", reset)
    return () => {
      document.removeEventListener("visibilitychange", reset)
      canvas.removeEventListener("webglcontextlost", reset)
      reset()
    }
  }, [gl])

  useBeforePhysicsStep(() => {
    timing.current.stepStart = performance.now()
  })

  useAfterPhysicsStep(() => {
    const sample = timing.current
    if (sample.stepStart === null) return
    sample.stepTotal += performance.now() - sample.stepStart
    sample.steps++
    sample.stepStart = null
  })

  useFrame(() => {
    webglGpuTimerEnd(gl)
    if (document.hidden) return
    const sample = timing.current
    const now = performance.now()
    if (sample.start === null) {
      sample.start = now
      sample.steps = sample.stepTotal = 0
      return
    }
    sample.frames++
    const elapsed = now - sample.start
    if (elapsed < SAMPLE_MS || worldPeekGameSession() !== session) return

    const { render, memory, programs } = gl.info
    const metrics: SceneMetrics = {
      fps: (sample.frames * 1000) / elapsed,
      frameMs: elapsed / sample.frames,
      stepMs: sample.steps ? sample.stepTotal / sample.steps : null,
      bodies: world.bodies.len(),
      colliders: world.colliders.len(),
      calls: render.calls,
      triangles: render.triangles,
      textures: memory.textures,
      geometries: memory.geometries,
      programs: programs?.length ?? null,
      ...voxels,
      heapUsedBytes: heapUsedBytes(),
      gpuMs: webglGpuTimerConsume(gl),
    }
    timing.current = { ...newWindow(), start: now }
    published.current = true
    useSceneMetrics.setState(metrics, true)
    webglGpuTimerBegin(gl)
  })

  return null
}
