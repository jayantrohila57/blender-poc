import { gameVoxelInspectorDiagnosticsPeek } from "@modules/_shared/utils/game-voxel-inspector-diagnostics"
import { worldPeekGameSession } from "@modules/world"

/** Scene colliders trail volume replacement by at least one React commit. */
export function gamePrototypeWaitForVoxelColliders(
  isStale: () => boolean,
  timeoutMs = 30_000
): Promise<boolean> {
  const session = worldPeekGameSession()
  if (!session) return Promise.resolve(false)
  const generation = session.getSessionGeneration()
  const volumeRevision = session.getRevision()
  const deadline = Date.now() + timeoutMs

  return new Promise((resolve) => {
    const tick = () => {
      if (isStale()) {
        resolve(false)
        return
      }
      const active = worldPeekGameSession()
      if (
        !active ||
        active.getSessionGeneration() !== generation ||
        active.getRevision() !== volumeRevision
      ) {
        resolve(false)
        return
      }
      const diagnostics = gameVoxelInspectorDiagnosticsPeek()
      if (
        diagnostics.revision === volumeRevision &&
        diagnostics.voxelColliderCount > 0
      ) {
        resolve(true)
        return
      }
      if (Date.now() >= deadline) {
        resolve(false)
        return
      }
      window.setTimeout(tick, 50)
    }
    tick()
  })
}
