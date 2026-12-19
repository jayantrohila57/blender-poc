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
  type LabScenarioRunResult,
  labRunScenario,
} from "@modules/lab/utils/lab-run-scenario"
