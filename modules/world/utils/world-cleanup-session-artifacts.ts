import { worldResetRollValidationContextCache } from "@modules/world/utils/world-acquire-roll-validation-context"
import {
  worldInvalidateInspectorSnapshotCache,
  worldResetInspectorVolumeMetricsCache,
} from "@modules/world/utils/world-read-inspector-snapshot"

/** Drops derived caches tied to the previous session revision/generation. */
export function worldCleanupSessionArtifacts(): void {
  worldResetRollValidationContextCache()
  worldResetInspectorVolumeMetricsCache()
  worldInvalidateInspectorSnapshotCache()
}
