export type LabScenarioStatus =
  | "pending"
  | "in_progress"
  | "implemented"
  | "incomplete"
  | "blocked"
  | "deferred"

export type LabManualVerification =
  "pending" | "partial" | "verified" | "blocked_hardware" | "not_run"

export type LabScenarioCategory =
  | "movement"
  | "gravity"
  | "jumping"
  | "input"
  | "camera"
  | "voxel"
  | "terrain"
  | "environment"
  | "water"
  | "interaction"
  | "hazards"
  | "entities"
  | "lighting"
  | "editor"
  | "objectives"
  | "lifecycle"
  | "performance"

export type LabScenario = Readonly<{
  id: string
  title: string
  category: LabScenarioCategory
  description: string
  instructions: string
  expectedBehaviour: string
  requiredCapabilities: readonly string[]
  limitations: string
  /** Engine + layout complete and loadable in Lab. */
  status: LabScenarioStatus
  runnable: boolean
  manualVerification: LabManualVerification
}>
