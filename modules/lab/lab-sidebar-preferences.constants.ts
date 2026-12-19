import type { LabScenarioCategory } from "@modules/lab/lab-scenario.types"

export const LAB_SIDEBAR_PREFERENCES_STORAGE_KEY = "lab_sidebar_preferences_v1"
export const LAB_SIDEBAR_PREFERENCES_VERSION = 1

export type LabSidebarPreferences = Readonly<{
  version: number
  open: boolean
  expandedCategories: readonly LabScenarioCategory[]
}>

export const LAB_SIDEBAR_PREFERENCES_DEFAULT: LabSidebarPreferences = {
  version: LAB_SIDEBAR_PREFERENCES_VERSION,
  open: true,
  expandedCategories: [],
}

/** Compact width for the scenario list (inside app inset). */
export const LAB_SCENARIO_SIDEBAR_WIDTH = "14rem"
