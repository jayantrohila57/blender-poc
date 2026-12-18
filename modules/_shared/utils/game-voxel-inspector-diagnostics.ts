export type GameVoxelInspectorDiagnostics = {
  revision: number
  instanceCount: number
  materialBatchCount: number
  /** Heuristic from instanced material batches — not WebGL/renderer statistics. */
  estimatedVoxelDrawCalls: number
  voxelColliderCount: number
  hasVoxelFloor: boolean
  sharedGeometryResourceCount: number
  distinctMaterialResourceCount: number
}

const EMPTY_DIAGNOSTICS: GameVoxelInspectorDiagnostics = {
  revision: 0,
  instanceCount: 0,
  materialBatchCount: 0,
  estimatedVoxelDrawCalls: 0,
  voxelColliderCount: 0,
  hasVoxelFloor: false,
  sharedGeometryResourceCount: 0,
  distinctMaterialResourceCount: 0,
}

let currentDiagnostics: GameVoxelInspectorDiagnostics = EMPTY_DIAGNOSTICS

type GameVoxelInspectorDiagnosticsListener = () => void

const listeners = new Set<GameVoxelInspectorDiagnosticsListener>()

export function gameVoxelInspectorDiagnosticsPublish(
  next: GameVoxelInspectorDiagnostics
): void {
  currentDiagnostics = next
  for (const listener of listeners) {
    listener()
  }
}

export function gameVoxelInspectorDiagnosticsPeek(): GameVoxelInspectorDiagnostics {
  return currentDiagnostics
}

export function gameVoxelInspectorDiagnosticsSubscribe(
  listener: GameVoxelInspectorDiagnosticsListener
): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** @internal Test isolation */
export function gameVoxelInspectorDiagnosticsResetForTests(): void {
  currentDiagnostics = EMPTY_DIAGNOSTICS
  listeners.clear()
}