"use client"

import {
  InspectorAccordion,
  InspectorAccordionSection,
} from "@modules/_shared/components/inspector-accordion"
import {
  InspectorPropertyAxisGroup,
  InspectorPropertyGrid,
} from "@modules/_shared/components/inspector-property-row"
import {
  gameVoxelInspectorDiagnosticsPeek,
  gameVoxelInspectorDiagnosticsSubscribe,
} from "@modules/_shared/utils/game-voxel-inspector-diagnostics"
import { PHYSICS_WORLD } from "@modules/physics"
import { worldIsActiveRollMutationLocked } from "@modules/world"
import { WorldSessionControls } from "@modules/world/components/world-session-controls"
import {
  worldFormatBlockDistributionSummary,
  worldFormatFloorCoverage,
  worldFormatGridVisibility,
  worldFormatMeters,
  worldFormatSessionStatus,
  worldFormatSpawnTile,
  worldFormatTileBounds,
  worldFormatTileCount,
} from "@modules/world/utils/world-format-inspector"
import { worldSubscribeInspectorSnapshot } from "@modules/world/utils/world-inspector-snapshot-subscribe"
import { worldReadInspectorSnapshot } from "@modules/world/utils/world-read-inspector-snapshot"
import {
  worldPeekSessionLifecycle,
  worldSubscribeSessionLifecycle,
} from "@modules/world/utils/world-session-lifecycle"
import { useSyncExternalStore } from "react"

const WORLD_INSPECTOR_SECTIONS = [
  "dimensions",
  "session",
  "voxels",
  "rendering",
  "physics",
  "grid",
] as const

export function WorldInspector() {
  const lifecycle = useSyncExternalStore(
    worldSubscribeSessionLifecycle,
    worldPeekSessionLifecycle,
    worldPeekSessionLifecycle
  )
  const snapshot = useSyncExternalStore(
    worldSubscribeInspectorSnapshot,
    worldReadInspectorSnapshot,
    worldReadInspectorSnapshot
  )
  const sceneDiagnostics = useSyncExternalStore(
    gameVoxelInspectorDiagnosticsSubscribe,
    gameVoxelInspectorDiagnosticsPeek,
    gameVoxelInspectorDiagnosticsPeek
  )

  return (
    <div className="w-full min-w-0" data-slot="world-inspector">
      <InspectorAccordion defaultOpen={[...WORLD_INSPECTOR_SECTIONS]}>
        <InspectorAccordionSection title="Dimensions" value="dimensions">
          <InspectorPropertyAxisGroup
            items={[
              {
                label: "Width",
                value: worldFormatMeters(snapshot.widthMeters),
              },
              {
                label: "Depth",
                value: worldFormatMeters(snapshot.depthMeters),
              },
            ]}
          />
          <InspectorPropertyGrid
            items={[
              {
                label: "Playable tiles",
                value: worldFormatTileBounds(snapshot.playableTileBounds),
              },
              {
                label: "Configured spawn",
                value: worldFormatSpawnTile(snapshot.configuredSpawnTile),
              },
              {
                label: "Resolved spawn",
                value: snapshot.resolvedSpawnTile
                  ? worldFormatSpawnTile(snapshot.resolvedSpawnTile)
                  : "—",
              },
              {
                label: "Spawn fallback",
                value: snapshot.spawnUsedFallback ? "Yes" : "No",
              },
              ...(snapshot.floorCoverage
                ? [
                    {
                      label: "Floor coverage",
                      value: worldFormatFloorCoverage(snapshot.floorCoverage),
                    },
                  ]
                : []),
            ]}
          />
        </InspectorAccordionSection>

        <InspectorAccordionSection title="Session" value="session">
          <InspectorPropertyGrid
            items={[
              {
                label: "Status",
                value: worldFormatSessionStatus(snapshot.sessionStatus),
              },
              {
                label: "Canvas refs",
                value: String(snapshot.sessionAttachCount),
              },
              {
                label: "Generation",
                value:
                  snapshot.sessionGeneration === null
                    ? "—"
                    : String(snapshot.sessionGeneration),
              },
              {
                label: "Revision",
                value:
                  snapshot.voxelRevision === null
                    ? "—"
                    : String(snapshot.voxelRevision),
              },
              {
                label: "Lifecycle",
                value: lifecycle.phase,
              },
            ]}
          />
          <WorldSessionControls />
        </InspectorAccordionSection>

        <InspectorAccordionSection title="Voxels" value="voxels">
          <InspectorPropertyGrid
            items={[
              {
                label: "Occupied cells",
                value:
                  snapshot.occupiedCellCount === null
                    ? "—"
                    : String(snapshot.occupiedCellCount),
              },
              {
                label: "Blocks",
                value:
                  snapshot.blockDistribution === null
                    ? "—"
                    : worldFormatBlockDistributionSummary(
                        snapshot.blockDistribution
                      ),
              },
            ]}
          />
        </InspectorAccordionSection>

        <InspectorAccordionSection title="Rendering" value="rendering">
          <InspectorPropertyGrid
            items={[
              {
                label: "Instances",
                value: String(sceneDiagnostics.instanceCount),
              },
              {
                label: "Material batches",
                value: String(sceneDiagnostics.materialBatchCount),
              },
              {
                label: "Est. voxel draw calls",
                value: String(sceneDiagnostics.estimatedVoxelDrawCalls),
              },
              {
                label: "Shared geometries",
                value: String(sceneDiagnostics.sharedGeometryResourceCount),
              },
              {
                label: "Distinct materials",
                value: String(sceneDiagnostics.distinctMaterialResourceCount),
              },
              {
                label: "Sync revision",
                value: String(sceneDiagnostics.revision),
              },
            ]}
          />
          <p className="text-muted-foreground px-3 pb-2 text-[10px] leading-relaxed">
            Draw-call and resource counts are derived from voxel batching, not
            live WebGL or renderer statistics.
          </p>
        </InspectorAccordionSection>

        <InspectorAccordionSection title="Physics" value="physics">
          <InspectorPropertyGrid
            items={[
              {
                label: "Voxel colliders",
                value: String(sceneDiagnostics.voxelColliderCount),
              },
              {
                label: "Boundary colliders",
                value: String(snapshot.boundaryColliderCount),
              },
              {
                label: "Voxel floor",
                value: sceneDiagnostics.hasVoxelFloor ? "Yes" : "No",
              },
              {
                label: "Gravity",
                value: `${PHYSICS_WORLD.gravityMetersPerSecondSquared} m/s²`,
              },
              {
                label: "Timestep",
                value: `${PHYSICS_WORLD.fixedTimestepSeconds.toFixed(4)} s`,
              },
              {
                label: "Roll mutation lock",
                value: worldIsActiveRollMutationLocked() ? "Locked" : "Open",
              },
            ]}
          />
        </InspectorAccordionSection>

        <InspectorAccordionSection title="Grid" value="grid">
          <InspectorPropertyGrid
            items={[
              {
                label: "Tile size",
                value: worldFormatMeters(snapshot.tileSizeMeters),
              },
              {
                label: "Tile count",
                value: worldFormatTileCount(snapshot.tileCount),
              },
              {
                label: "Visibility",
                value: worldFormatGridVisibility(snapshot.gridVisible),
              },
            ]}
          />
        </InspectorAccordionSection>
      </InspectorAccordion>
    </div>
  )
}
