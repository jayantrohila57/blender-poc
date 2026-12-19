import { worldCreateRollValidationContext } from "@modules/world/utils/world-create-roll-validation-context"
import type { WorldVoxelRollValidationContext } from "@modules/world/world-roll-validation.types"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

let worldRollValidationContextCache: {
  session: WorldGameSession
  revision: number
  context: WorldVoxelRollValidationContext
} | null = null

export function worldAcquireRollValidationContext(
  session: WorldGameSession
): WorldVoxelRollValidationContext {
  const revision = session.getRevision()
  if (
    worldRollValidationContextCache?.session === session &&
    worldRollValidationContextCache.revision === revision
  ) {
    return worldRollValidationContextCache.context
  }

  const context = worldCreateRollValidationContext(session.createSnapshot())
  worldRollValidationContextCache = { session, revision, context }
  return context
}

/** Release the detached session and its spatial index. */
export function worldResetRollValidationContextCache(): void {
  worldRollValidationContextCache = null
}
