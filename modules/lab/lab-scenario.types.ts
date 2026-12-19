export type LabScenarioStatus =
  | "pending"
  | "in_progress"
  | "implemented"
  | "manually_verified"
  | "blocked"
  | "deferred"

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
  status: LabScenarioStatus
  runnable: boolean
}>
