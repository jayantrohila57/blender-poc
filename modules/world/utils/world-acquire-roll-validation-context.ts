import { worldCreateRollValidationContext } from "@modules/world/utils/world-create-roll-validation-context"
import type { WorldVoxelRollValidationContext } from "@modules/world/world-roll-validation.types"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

let worldRollValidationContextCache: {
  revision: number
  context: WorldVoxelRollValidationContext
} | null = null

export function worldAcquireRollValidationContext(
  session: WorldGameSession
): WorldVoxelRollValidationContext {
  const revision = session.getRevision()
  if (
    worldRollValidationContextCache &&
    worldRollValidationContextCache.revision === revision
  ) {
    return worldRollValidationContextCache.context
  }

  const context = worldCreateRollValidationContext(session.createSnapshot())
  worldRollValidationContextCache = { revision, context }
  return context
}

/** @internal Test isolation */
export function worldResetRollValidationContextCacheForTests(): void {
  worldRollValidationContextCache = null
}