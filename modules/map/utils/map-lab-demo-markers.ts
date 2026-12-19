import { mapTileToWorldCenter } from "@modules/map/utils/map-coordinates"
import type { MapLabScenarioId } from "@modules/map/utils/map-lab-scenarios"
import type { MapManager } from "@modules/map/utils/map-manager"

export function mapLabSeedDemoMarkers(
  manager: MapManager,
  scenarioId: MapLabScenarioId
): void {
  manager.clearMarkers()

  manager.registerMarker({
    id: "demo-spawn",
    type: "spawn",
    worldPosition: mapTileToWorldCenter({ tileX: 0, tileZ: 0 }),
    label: "Demo spawn",
    metadata: { demo: true, scenario: scenarioId },
  })

  manager.registerMarker({
    id: "demo-destination",
    type: "destination",
    worldPosition: mapTileToWorldCenter({ tileX: 6, tileZ: -4 }),
    label: "Demo destination",
    metadata: { demo: true },
  })

  manager.registerMarker({
    id: "demo-checkpoint",
    type: "checkpoint",
    worldPosition: mapTileToWorldCenter({ tileX: -4, tileZ: 6 }),
    label: "Demo checkpoint",
    metadata: { demo: true },
  })

  manager.registerMarker({
    id: "demo-collectible",
    type: "collectible",
    worldPosition: mapTileToWorldCenter({ tileX: 3, tileZ: 3 }),
    label: "Demo pickup",
    metadata: { demo: true },
  })

  manager.registerMarker({
    id: "demo-hazard",
    type: "hazard",
    worldPosition: mapTileToWorldCenter({ tileX: -5, tileZ: 5 }),
    label: "Demo hazard",
    metadata: { demo: true },
  })

  if (scenarioId === "negative-chunks") {
    manager.registerMarker({
      id: "demo-waypoint-negative",
      type: "waypoint",
      worldPosition: mapTileToWorldCenter({ tileX: -18, tileZ: -18 }),
      label: "Far negative waypoint",
      metadata: { demo: true, chunkEdge: true },
    })
  }
}
