export { LabShell } from "@modules/lab/components/lab-shell"
export {
  LAB_PLAYER_ANIMATION_GROUPS,
  LAB_PLAYER_MOVEMENT_GROUPS,
  type LabFocusedScenarioGroup,
} from "@modules/lab/lab-player-workspace"
export type {
  LabManualVerification,
  LabScenario,
  LabScenarioCategory,
  LabScenarioStatus,
} from "@modules/lab/lab-scenario.types"
export {
  LAB_SCENARIO_COUNT,
  LAB_SCENARIOS,
  labScenarioById,
} from "@modules/lab/lab-scenario-registry"
export {
  LAB_INTEGRATION_SCENARIO_IDS,
  type LabScenarioSystemAssociation,
  labPrimarySystemForScenario,
  labScenarioSystemAssociation,
} from "@modules/lab/lab-scenario-system-associations"
export {
  LAB_SYSTEM_CATEGORIES,
  LAB_SYSTEMS,
  type LabSystemCategoryId,
  type LabSystemDefinition,
  type LabSystemId,
  labIntegrationScenarios,
  labScenarioGroupsForScope,
  labScenariosForSystem,
  labSystemById,
  labSystemForScenario,
  labSystemsInCategory,
} from "@modules/lab/lab-system-registry"
export {
  type LabScenarioRunResult,
  labRunScenario,
} from "@modules/lab/utils/lab-run-scenario"
