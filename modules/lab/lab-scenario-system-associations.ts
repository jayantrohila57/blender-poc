import { LAB_SCENARIOS } from "@modules/lab/lab-scenario-registry"
import type { LabSystemId } from "@modules/lab/lab-system-registry"

export const LAB_INTEGRATION_SCENARIO_IDS = [
  "challenge-environmental-integration",
  "objects-switches-doors",
  "physics-destructible-support",
  "world-edit-persistence",
] as const

export type LabScenarioSystemAssociation = Readonly<{
  primary: LabSystemId
  secondary?: readonly LabSystemId[]
}>

/** Canonical primary lab system per scenario; optional secondary cross-links. */
export const LAB_SCENARIO_SYSTEM_ASSOCIATIONS: Readonly<
  Record<string, LabScenarioSystemAssociation>
> = {
  "movement-flat-rolling": { primary: "movement" },
  "movement-rapid-turns": { primary: "movement" },
  "movement-bridge": { primary: "movement", secondary: ["physics"] },
  "movement-gap": { primary: "movement", secondary: ["physics"] },
  "jumping-steps": { primary: "movement" },
  "gravity-ledge": {
    primary: "movement",
    secondary: ["attributes", "physics"],
  },
  "gravity-void-recovery": { primary: "movement", secondary: ["sessions"] },
  "input-keyboard": { primary: "input" },
  "input-gamepad": { primary: "input" },
  "water-swim": { primary: "fluids", secondary: ["movement"] },
  "terrain-hills": { primary: "terrain", secondary: ["voxels"] },
  "performance-metrics-hud": {
    primary: "rendering",
    secondary: ["hud", "performance"],
  },
  "voxel-million-storage": { primary: "performance", secondary: ["voxels"] },
  "objectives-reach-destination": { primary: "objectives" },
  "hazards-floor-tile": { primary: "attributes", secondary: ["entities"] },
  "lifecycle-session-replace": { primary: "sessions", secondary: ["voxels"] },
  "interaction-place-platform": { primary: "interactions" },
  "interaction-excavation": { primary: "interactions" },
  "interaction-push-pull": { primary: "interactions" },
  "interaction-bridge-build": { primary: "interactions" },
  "interaction-trail-clear": {
    primary: "interactions",
    secondary: ["objectives"],
  },
  "objects-switches-doors": { primary: "interactions" },
  "objects-pressure-plates": {
    primary: "collision",
    secondary: ["interactions"],
  },
  "objects-moving-platforms": {
    primary: "interactions",
    secondary: ["entities"],
  },
  "objects-elevator": { primary: "interactions", secondary: ["entities"] },
  "objects-collectibles": { primary: "progression", secondary: ["objectives"] },
  "physics-surface-friction": { primary: "physics" },
  "physics-gravity-zones": { primary: "physics" },
  "physics-water-currents": { primary: "fluids", secondary: ["physics"] },
  "physics-destructible-support": { primary: "physics", secondary: ["voxels"] },
  "physics-falling-hazards": { primary: "physics", secondary: ["entities"] },
  "terrain-cave-traverse": { primary: "terrain", secondary: ["lighting"] },
  "entities-pathfinding": { primary: "entities" },
  "world-chunk-streaming": { primary: "voxels", secondary: ["performance"] },
  "world-edit-persistence": {
    primary: "persistence",
    secondary: ["interactions", "voxels"],
  },
}

function labValidateScenarioSystemAssociations(): void {
  const integration = new Set<string>(LAB_INTEGRATION_SCENARIO_IDS)
  for (const scenario of LAB_SCENARIOS) {
    if (integration.has(scenario.id)) {
      continue
    }
    if (!LAB_SCENARIO_SYSTEM_ASSOCIATIONS[scenario.id]) {
      throw new Error(
        `Missing lab system association for scenario "${scenario.id}"`
      )
    }
  }
}

labValidateScenarioSystemAssociations()

export function labScenarioSystemAssociation(
  scenarioId: string
): LabScenarioSystemAssociation | undefined {
  return LAB_SCENARIO_SYSTEM_ASSOCIATIONS[scenarioId]
}

export function labPrimarySystemForScenario(
  scenarioId: string
): LabSystemId | undefined {
  return LAB_SCENARIO_SYSTEM_ASSOCIATIONS[scenarioId]?.primary
}

export function labScenarioListedUnderSystem(
  scenarioId: string,
  systemId: LabSystemId
): boolean {
  const association = LAB_SCENARIO_SYSTEM_ASSOCIATIONS[scenarioId]
  if (!association) return false
  if (association.primary === systemId) return true
  return association.secondary?.includes(systemId) ?? false
}
