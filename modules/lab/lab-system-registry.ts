import type { LabFocusedScenarioGroup } from "@modules/lab/lab-player-workspace"
import type { LabScenario } from "@modules/lab/lab-scenario.types"
import {
  LAB_SCENARIOS,
  labScenarioById,
} from "@modules/lab/lab-scenario-registry"
import {
  LAB_INTEGRATION_SCENARIO_IDS,
  labPrimarySystemForScenario,
} from "@modules/lab/lab-scenario-system-associations"

export type LabSystemCategoryId =
  | "world"
  | "player"
  | "gameplay"
  | "simulation"
  | "presentation"
  | "infrastructure"

export type LabSystemId =
  | "environment"
  | "terrain"
  | "voxels"
  | "materials"
  | "weather"
  | "attributes"
  | "movement"
  | "progression"
  | "status-effects"
  | "abilities"
  | "elements"
  | "interactions"
  | "resources"
  | "objectives"
  | "physics"
  | "fluids"
  | "collision"
  | "entities"
  | "rendering"
  | "camera"
  | "lighting"
  | "map"
  | "hud"
  | "audio"
  | "input"
  | "sessions"
  | "persistence"
  | "events"
  | "performance"

export type LabSystemDefinition = Readonly<{
  id: LabSystemId
  category: LabSystemCategoryId
  label: string
  description: string
}>

export type LabSystemCategoryDefinition = Readonly<{
  id: LabSystemCategoryId
  label: string
  description: string
}>

export const LAB_SYSTEM_CATEGORIES: readonly LabSystemCategoryDefinition[] = [
  {
    id: "world",
    label: "World",
    description: "Environment, terrain, voxels, materials, and weather.",
  },
  {
    id: "player",
    label: "Player",
    description: "Attributes, movement, progression, and status effects.",
  },
  {
    id: "gameplay",
    label: "Gameplay",
    description:
      "Abilities, elements, interactions, resources, and objectives.",
  },
  {
    id: "simulation",
    label: "Simulation",
    description: "Physics, fluids, collision, and entities.",
  },
  {
    id: "presentation",
    label: "Presentation",
    description: "Rendering, camera, lighting, map, HUD, and audio.",
  },
  {
    id: "infrastructure",
    label: "Infrastructure",
    description: "Input, sessions, persistence, events, and performance.",
  },
]

export { LAB_INTEGRATION_SCENARIO_IDS } from "@modules/lab/lab-scenario-system-associations"

export const LAB_SYSTEMS: readonly LabSystemDefinition[] = [
  {
    id: "environment",
    category: "world",
    label: "Environment",
    description: "Sky, fog, and daytime presentation.",
  },
  {
    id: "terrain",
    category: "world",
    label: "Terrain",
    description: "Heightfields, caves, and terrain streaming.",
  },
  {
    id: "voxels",
    category: "world",
    label: "Voxels",
    description: "Sparse volumes, chunk storage, and lattice editing.",
  },
  {
    id: "materials",
    category: "world",
    label: "Materials",
    description: "Surface materials and block visual roles.",
  },
  {
    id: "weather",
    category: "world",
    label: "Weather",
    description: "Atmosphere and weather presentation (future).",
  },
  {
    id: "movement",
    category: "player",
    label: "Movement",
    description: "Rolling, jumping, gravity, and swimming locomotion.",
  },
  {
    id: "attributes",
    category: "player",
    label: "Attributes",
    description: "Health, stamina, and attribute-driven tuning.",
  },
  {
    id: "status-effects",
    category: "player",
    label: "Status effects",
    description: "Buffs, debuffs, and regeneration policies.",
  },
  {
    id: "progression",
    category: "player",
    label: "Progression",
    description: "Checkpoints, collectibles, and long-term growth.",
  },
  {
    id: "interactions",
    category: "gameplay",
    label: "Interactions",
    description: "World manipulation, switches, and object puzzles.",
  },
  {
    id: "objectives",
    category: "gameplay",
    label: "Objectives",
    description: "Goals, destinations, and challenge completion.",
  },
  {
    id: "elements",
    category: "gameplay",
    label: "Elements",
    description: "Elemental combinations and reactions.",
  },
  {
    id: "abilities",
    category: "gameplay",
    label: "Abilities",
    description: "Composable player abilities (mechanics + visuals).",
  },
  {
    id: "resources",
    category: "gameplay",
    label: "Resources",
    description: "Consumables and resource-driven actions.",
  },
  {
    id: "physics",
    category: "simulation",
    label: "Physics",
    description: "Rapier world, friction, zones, and structural collapse.",
  },
  {
    id: "fluids",
    category: "simulation",
    label: "Fluids",
    description: "Water volumes, swim, and currents.",
  },
  {
    id: "collision",
    category: "simulation",
    label: "Collision",
    description: "Triggers, plates, and contact resolution checks.",
  },
  {
    id: "entities",
    category: "simulation",
    label: "Entities",
    description: "AI motion, hazards, and pathfinding.",
  },
  {
    id: "rendering",
    category: "presentation",
    label: "Rendering",
    description: "Scene canvas, metrics, and world mesh presentation.",
  },
  {
    id: "camera",
    category: "presentation",
    label: "Camera",
    description: "Follow camera and viewport behaviour.",
  },
  {
    id: "lighting",
    category: "presentation",
    label: "Lighting",
    description: "Scene lights and time-of-day response.",
  },
  {
    id: "map",
    category: "presentation",
    label: "Map",
    description: "Minimap, markers, and map manager tooling.",
  },
  {
    id: "hud",
    category: "presentation",
    label: "HUD",
    description: "Gameplay overlays and resource bars.",
  },
  {
    id: "audio",
    category: "presentation",
    label: "Audio",
    description: "Spatial audio and feedback (future).",
  },
  {
    id: "input",
    category: "infrastructure",
    label: "Input",
    description: "Keyboard, gamepad, and touch directional adapters.",
  },
  {
    id: "sessions",
    category: "infrastructure",
    label: "Sessions",
    description: "Atomic session replacement and lifecycle gates.",
  },
  {
    id: "persistence",
    category: "infrastructure",
    label: "Persistence",
    description: "Edit persistence and saved world state.",
  },
  {
    id: "events",
    category: "infrastructure",
    label: "Events",
    description: "Gameplay event bus and observers.",
  },
  {
    id: "performance",
    category: "infrastructure",
    label: "Performance",
    description: "Metrics HUD and large-scale stress layouts.",
  },
]

export function labSystemById(
  id: LabSystemId
): LabSystemDefinition | undefined {
  return LAB_SYSTEMS.find((system) => system.id === id)
}

export function labSystemsInCategory(
  category: LabSystemCategoryId
): readonly LabSystemDefinition[] {
  return LAB_SYSTEMS.filter((system) => system.category === category)
}

export function labScenariosForSystem(
  system: LabSystemDefinition
): readonly LabScenario[] {
  const integration = new Set<string>(LAB_INTEGRATION_SCENARIO_IDS)
  return LAB_SCENARIOS.filter((scenario) => {
    if (integration.has(scenario.id)) return false
    return labPrimarySystemForScenario(scenario.id) === system.id
  })
}

export function labIntegrationScenarios(): readonly LabScenario[] {
  return LAB_INTEGRATION_SCENARIO_IDS.map((id) => labScenarioById(id)).filter(
    (scenario): scenario is LabScenario => scenario !== undefined
  )
}

export function labSystemForScenario(
  scenarioId: string
): LabSystemDefinition | undefined {
  if (
    (LAB_INTEGRATION_SCENARIO_IDS as readonly string[]).includes(scenarioId)
  ) {
    return undefined
  }
  const primaryId = labPrimarySystemForScenario(scenarioId)
  if (!primaryId) return undefined
  return labSystemById(primaryId)
}

/** Scope used by dashboard and legacy links. Each scenario has one canonical home. */
export function labScenarioGroupsForScope(
  scope: string
): readonly LabFocusedScenarioGroup[] {
  if (scope === "integration") {
    return [
      {
        label: "Integration",
        ids: labIntegrationScenarios().map((scenario) => scenario.id),
      },
    ]
  }
  const system = LAB_SYSTEMS.find((item) => item.id === scope)
  if (!system) return []
  const scenarios = labScenariosForSystem(system)
  return scenarios.length
    ? [{ label: system.label, ids: scenarios.map((scenario) => scenario.id) }]
    : []
}

/** Catch duplicate or missing scenario ownership at registry initialization. */
function labValidateCanonicalScenarioOwnership() {
  const assigned = [
    ...LAB_SYSTEMS.flatMap(labScenariosForSystem),
    ...labIntegrationScenarios(),
  ].map((scenario) => scenario.id)
  if (
    assigned.length !== LAB_SCENARIOS.length ||
    new Set(assigned).size !== assigned.length
  ) {
    throw new Error(
      "Lab scenario ownership must include every registered scenario exactly once."
    )
  }
}
labValidateCanonicalScenarioOwnership()
