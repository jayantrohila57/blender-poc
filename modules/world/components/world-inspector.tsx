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
  worldFormatGridVisibility,
  worldFormatMeters,
  worldFormatTileCount,
} from "@modules/world/utils/world-format-inspector"
import { worldReadInspectorSnapshot } from "@modules/world/utils/world-read-inspector-snapshot"

const WORLD_INSPECTOR_SECTIONS = ["dimensions", "grid"] as const

export function WorldInspector() {
  const snapshot = worldReadInspectorSnapshot()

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
              ...(snapshot.voxelRevision === null
                ? []
                : [
                    {
                      label: "Voxel revision",
                      value: String(snapshot.voxelRevision),
                    },
                    {
                      label: "Occupied cells",
                      value: String(snapshot.occupiedCellCount ?? 0),
                    },
                  ]),
            ]}
          />
        </InspectorAccordionSection>
      </InspectorAccordion>
    </div>
  )
}
