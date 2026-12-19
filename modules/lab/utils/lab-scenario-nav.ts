import type {
  LabScenario,
  LabScenarioCategory,
} from "@modules/lab/lab-scenario.types"
import { LAB_SCENARIOS } from "@modules/lab/lab-scenario-registry"

/** Display order for collapsible scenario groups in the Lab nav. */
export const LAB_SCENARIO_CATEGORY_ORDER: readonly LabScenarioCategory[] = [
  "movement",
  "jumping",
  "gravity",
  "input",
  "water",
  "terrain",
  "environment",
  "interaction",
  "entities",
  "hazards",
  "objectives",
  "voxel",
  "editor",
  "lifecycle",
  "performance",
  "camera",
  "lighting",
] as const

export const LAB_SCENARIO_CATEGORY_LABEL: Record<LabScenarioCategory, string> =
  {
    movement: "Movement",
    gravity: "Gravity",
    jumping: "Jumping",
    input: "Input",
    camera: "Camera",
    voxel: "Voxel world",
    terrain: "Terrain",
    environment: "Environment",
    water: "Water",
    interaction: "Interaction",
    hazards: "Hazards",
    entities: "Entities",
    lighting: "Lighting",
    editor: "World editor",
    objectives: "Objectives",
    lifecycle: "Session",
    performance: "Performance",
  }

/** Concise labels for the sidebar only — registry titles stay unchanged. */
export const LAB_SCENARIO_NAV_LABEL_BY_ID: Readonly<Record<string, string>> = {
  "movement-flat-rolling": "Flat rolling",
  "movement-rapid-turns": "Rapid turns",
  "movement-bridge": "Narrow bridge",
  "movement-gap": "Gap crossing",
  "jumping-steps": "Stair ascent",
  "gravity-ledge": "Ledge drops",
  "gravity-void-recovery": "Void recovery",
  "input-keyboard": "Keyboard",
  "input-gamepad": "Gamepad",
  "water-swim": "Swimming",
  "terrain-hills": "Rolling hills",
  "performance-metrics-hud": "Metrics HUD",
  "voxel-million-storage": "Million voxels",
  "objectives-reach-destination": "Reach goal",
  "hazards-floor-tile": "Hazard course",
  "lifecycle-session-replace": "Session reload",
  "interaction-place-platform": "Place blocks",
  "interaction-excavation": "Excavation",
  "interaction-push-pull": "Push crates",
  "interaction-bridge-build": "Bridge build",
  "interaction-trail-clear": "Trail clear",
  "objects-switches-doors": "Switches",
  "objects-pressure-plates": "Pressure plates",
  "objects-moving-platforms": "Platforms",
  "objects-elevator": "Elevator",
  "objects-collectibles": "Collectibles",
  "physics-surface-friction": "Friction strips",
  "physics-gravity-zones": "Gravity zones",
  "physics-water-currents": "Water currents",
  "physics-destructible-support": "Collapse",
  "physics-falling-hazards": "Moving hazards",
  "terrain-cave-traverse": "Cave traverse",
  "entities-pathfinding": "Pathfinding",
  "world-chunk-streaming": "Chunk streaming",
  "world-edit-persistence": "Edit persist",
  "challenge-environmental-integration": "Integration",
}

export function labScenarioNavLabel(scenario: LabScenario): string {
  return LAB_SCENARIO_NAV_LABEL_BY_ID[scenario.id] ?? scenario.title
}

export function labScenarioFilterByQuery(
  query: string
): readonly LabScenario[] {
  const needle = query.trim().toLowerCase()
  if (!needle) return LAB_SCENARIOS
  return LAB_SCENARIOS.filter((scenario) => {
    const navLabel = labScenarioNavLabel(scenario).toLowerCase()
    return (
      navLabel.includes(needle) ||
      scenario.title.toLowerCase().includes(needle) ||
      scenario.id.includes(needle) ||
      scenario.description.toLowerCase().includes(needle) ||
      LAB_SCENARIO_CATEGORY_LABEL[scenario.category]
        .toLowerCase()
        .includes(needle)
    )
  })
}

export function labScenarioGroupByCategory(
  scenarios: readonly LabScenario[]
): ReadonlyMap<LabScenarioCategory, readonly LabScenario[]> {
  const map = new Map<LabScenarioCategory, LabScenario[]>()
  for (const scenario of scenarios) {
    const list = map.get(scenario.category) ?? []
    list.push(scenario)
    map.set(scenario.category, list)
  }
  return map
}

export function labScenarioOrderedCategories(
  grouped: ReadonlyMap<LabScenarioCategory, readonly LabScenario[]>
): readonly LabScenarioCategory[] {
  return LAB_SCENARIO_CATEGORY_ORDER.filter((category) => grouped.has(category))
}
