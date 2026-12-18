import { worldResetRollValidationContextCacheForTests } from "@modules/world/utils/world-acquire-roll-validation-context"
import { worldInvalidateInspectorSnapshotCache } from "@modules/world/utils/world-read-inspector-snapshot"
import { worldResetInspectorVolumeMetricsCacheForTests } from "@modules/world/utils/world-read-inspector-snapshot"

/** Drops derived caches tied to the previous session revision/generation. */
export function worldCleanupSessionArtifacts(): void {
  worldResetRollValidationContextCacheForTests()
  worldResetInspectorVolumeMetricsCacheForTests()
  worldInvalidateInspectorSnapshotCache()
}