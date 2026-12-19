export { LabShell } from "@modules/lab/components/lab-shell"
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
  type LabWorkspaceViewId,
  labIntegrationScenarios,
  labScenariosForSystem,
  labSystemById,
  labSystemForScenario,
  labSystemsInCategory,
} from "@modules/lab/lab-system-registry"
export {
  type LabScenarioRunResult,
  labRunScenario,
} from "@modules/lab/utils/lab-run-scenario"
