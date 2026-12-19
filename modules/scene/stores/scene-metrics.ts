import { create } from "zustand"

export type SceneMetrics = Readonly<{
  fps: number | null
  frameMs: number | null
  stepMs: number | null
  bodies: number | null
  colliders: number | null
  calls: number | null
  triangles: number | null
  textures: number | null
  geometries: number | null
  programs: number | null
  meshMs: number | null
  visibleCellCount: number | null
  loadedChunks: number | null
  storedChunks: number | null
  loadedVoxels: number | null
  storedVoxels: number | null
  heapUsedBytes: number | null
  gpuMs: number | null
}>

const INITIAL: SceneMetrics = {
  fps: null,
  frameMs: null,
  stepMs: null,
  bodies: null,
  colliders: null,
  calls: null,
  triangles: null,
  textures: null,
  geometries: null,
  programs: null,
  meshMs: null,
  visibleCellCount: null,
  loadedChunks: null,
  storedChunks: null,
  loadedVoxels: null,
  storedVoxels: null,
  heapUsedBytes: null,
  gpuMs: null,
}

export function sceneMetricsInitialState(): SceneMetrics {
  return { ...INITIAL }
}

export const useSceneMetrics = create<SceneMetrics>(() =>
  sceneMetricsInitialState()
)
