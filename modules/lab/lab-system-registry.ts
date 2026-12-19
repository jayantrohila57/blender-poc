import type { LabScenario } from "@modules/lab/lab-scenario.types"
import {
  LAB_SCENARIOS,
  labScenarioById,
} from "@modules/lab/lab-scenario-registry"

export type LabSystemCategoryId =
  | "world"
  | "player"
  | "gameplay"
  | "simulation"
  | "presentation"
  | "infrastructure"

export type LabWorkspaceViewId =
  "playground" | "scenarios" | "registry" | "documentation"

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
  workspaceViews: readonly LabWorkspaceViewId[]
  scenarioCategories: readonly LabScenario["category"][]
  scenarioIds?: readonly string[]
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

export const LAB_INTEGRATION_SCENARIO_IDS = [
  "challenge-environmental-integration",
  "objects-switches-doors",
  "physics-destructible-support",
  "world-edit-persistence",
] as const

export const LAB_SYSTEMS: readonly LabSystemDefinition[] = [
  {
    id: "environment",
    category: "world",
    label: "Environment",
    description: "Sky, fog, and daytime presentation.",
    workspaceViews: ["playground", "scenarios", "registry", "documentation"],
    scenarioCategories: ["environment"],
  },
  {
    id: "terrain",
    category: "world",
    label: "Terrain",
    description: "Heightfields, caves, and terrain streaming.",
    workspaceViews: ["playground", "scenarios", "registry", "documentation"],
    scenarioCategories: ["terrain"],
  },
  {
    id: "voxels",
    category: "world",
    label: "Voxels",
    description: "Sparse volumes, chunk storage, and lattice editing.",
    workspaceViews: ["playground", "scenarios", "registry", "documentation"],
    scenarioCategories: ["voxel", "editor"],
    scenarioIds: ["world-chunk-streaming"],
  },
  {
    id: "materials",
    category: "world",
    label: "Materials",
    description: "Surface materials and block visual roles.",
    workspaceViews: ["registry", "documentation"],
    scenarioCategories: [],
  },
  {
    id: "weather",
    category: "world",
    label: "Weather",
    description: "Atmosphere and weather presentation (future).",
    workspaceViews: ["documentation"],
    scenarioCategories: [],
  },
  {
    id: "movement",
    category: "player",
    label: "Movement",
    description: "Rolling, jumping, gravity, and swimming locomotion.",
    workspaceViews: ["playground", "scenarios", "registry", "documentation"],
    scenarioCategories: ["movement", "jumping", "gravity", "water"],
  },
  {
    id: "attributes",
    category: "player",
    label: "Attributes",
    description: "Health, stamina, and attribute-driven tuning.",
    workspaceViews: ["playground", "scenarios", "registry", "documentation"],
    scenarioCategories: ["hazards"],
  },
  {
    id: "status-effects",
    category: "player",
    label: "Status effects",
    description: "Buffs, debuffs, and regeneration policies.",
    workspaceViews: ["registry", "documentation"],
    scenarioCategories: [],
  },
  {
    id: "progression",
    category: "player",
    label: "Progression",
    description: "Checkpoints, collectibles, and long-term growth.",
    workspaceViews: ["documentation"],
    scenarioCategories: ["objectives"],
  },
  {
    id: "interactions",
    category: "gameplay",
    label: "Interactions",
    description: "World manipulation, switches, and object puzzles.",
    workspaceViews: ["playground", "scenarios", "registry", "documentation"],
    scenarioCategories: ["interaction"],
  },
  {
    id: "objectives",
    category: "gameplay",
    label: "Objectives",
    description: "Goals, destinations, and challenge completion.",
    workspaceViews: ["playground", "scenarios", "documentation"],
    scenarioCategories: ["objectives"],
  },
  {
    id: "elements",
    category: "gameplay",
    label: "Elements",
    description: "Elemental combinations and reactions.",
    workspaceViews: ["registry", "documentation"],
    scenarioCategories: [],
  },
  {
    id: "abilities",
    category: "gameplay",
    label: "Abilities",
    description: "Composable player abilities (mechanics + visuals).",
    workspaceViews: ["registry", "documentation"],
    scenarioCategories: [],
  },
  {
    id: "resources",
    category: "gameplay",
    label: "Resources",
    description: "Consumables and resource-driven actions.",
    workspaceViews: ["documentation"],
    scenarioCategories: [],
  },
  {
    id: "physics",
    category: "simulation",
    label: "Physics",
    description: "Rapier world, friction, zones, and structural collapse.",
    workspaceViews: ["playground", "scenarios", "documentation"],
    scenarioCategories: [],
    scenarioIds: [
      "physics-surface-friction",
      "physics-gravity-zones",
      "physics-destructible-support",
      "physics-falling-hazards",
    ],
  },
  {
    id: "fluids",
    category: "simulation",
    label: "Fluids",
    description: "Water volumes, swim, and currents.",
    workspaceViews: ["playground", "scenarios", "documentation"],
    scenarioCategories: ["water"],
  },
  {
    id: "collision",
    category: "simulation",
    label: "Collision",
    description: "Triggers, plates, and contact resolution checks.",
    workspaceViews: ["scenarios", "documentation"],
    scenarioCategories: [],
    scenarioIds: ["objects-pressure-plates"],
  },
  {
    id: "entities",
    category: "simulation",
    label: "Entities",
    description: "AI motion, hazards, and pathfinding.",
    workspaceViews: ["playground", "scenarios", "registry", "documentation"],
    scenarioCategories: ["entities", "hazards"],
  },
  {
    id: "rendering",
    category: "presentation",
    label: "Rendering",
    description: "Scene canvas, metrics, and world mesh presentation.",
    workspaceViews: ["playground", "documentation"],
    scenarioCategories: ["performance"],
    scenarioIds: ["performance-metrics-hud"],
  },
  {
    id: "camera",
    category: "presentation",
    label: "Camera",
    description: "Follow camera and viewport behaviour.",
    workspaceViews: ["scenarios", "documentation"],
    scenarioCategories: ["camera"],
  },
  {
    id: "lighting",
    category: "presentation",
    label: "Lighting",
    description: "Scene lights and time-of-day response.",
    workspaceViews: ["scenarios", "documentation"],
    scenarioCategories: ["lighting"],
  },
  {
    id: "map",
    category: "presentation",
    label: "Map",
    description: "Minimap, markers, and map manager tooling.",
    workspaceViews: ["playground", "scenarios", "documentation"],
    scenarioCategories: [],
    scenarioIds: [],
  },
  {
    id: "hud",
    category: "presentation",
    label: "HUD",
    description: "Gameplay overlays and resource bars.",
    workspaceViews: ["playground", "documentation"],
    scenarioCategories: ["performance"],
  },
  {
    id: "audio",
    category: "presentation",
    label: "Audio",
    description: "Spatial audio and feedback (future).",
    workspaceViews: ["documentation"],
    scenarioCategories: [],
  },
  {
    id: "input",
    category: "infrastructure",
    label: "Input",
    description: "Keyboard, gamepad, and touch directional adapters.",
    workspaceViews: ["playground", "scenarios", "documentation"],
    scenarioCategories: ["input"],
  },
  {
    id: "sessions",
    category: "infrastructure",
    label: "Sessions",
    description: "Atomic session replacement and lifecycle gates.",
    workspaceViews: ["scenarios", "documentation"],
    scenarioCategories: ["lifecycle"],
  },
  {
    id: "persistence",
    category: "infrastructure",
    label: "Persistence",
    description: "Edit persistence and saved world state.",
    workspaceViews: ["scenarios", "documentation"],
    scenarioCategories: ["editor"],
    scenarioIds: ["world-edit-persistence"],
  },
  {
    id: "events",
    category: "infrastructure",
    label: "Events",
    description: "Gameplay event bus and observers.",
    workspaceViews: ["documentation"],
    scenarioCategories: [],
  },
  {
    id: "performance",
    category: "infrastructure",
    label: "Performance",
    description: "Metrics HUD and large-scale stress layouts.",
    workspaceViews: ["playground", "scenarios", "documentation"],
    scenarioCategories: ["performance", "voxel"],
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
  const byCategory = new Set(system.scenarioCategories)
  const explicit = new Set(system.scenarioIds ?? [])
  const integration = new Set<string>(LAB_INTEGRATION_SCENARIO_IDS)
  return LAB_SCENARIOS.filter((scenario) => {
    if (integration.has(scenario.id)) return false
    if (explicit.has(scenario.id)) return true
    return byCategory.has(scenario.category)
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
  for (const system of LAB_SYSTEMS) {
    const scenarios = labScenariosForSystem(system)
    if (scenarios.some((entry) => entry.id === scenarioId)) {
      return system
    }
  }
  return undefined
}
