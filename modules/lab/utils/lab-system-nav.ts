import type { LabScenario } from "@modules/lab/lab-scenario.types"
import {
  LAB_SYSTEM_CATEGORIES,
  LAB_SYSTEMS,
  type LabSystemCategoryId,
  type LabSystemId,
  labIntegrationScenarios,
  labScenariosForSystem,
  labSystemsInCategory,
} from "@modules/lab/lab-system-registry"
import { labScenarioFilterByQuery } from "@modules/lab/utils/lab-scenario-nav"

export type LabSystemNavTree = Readonly<{
  categories: readonly {
    id: LabSystemCategoryId
    label: string
    systems: readonly {
      id: LabSystemId
      label: string
      scenarios: readonly LabScenario[]
    }[]
  }[]
  integration: readonly LabScenario[]
}>

export function labBuildSystemNavTree(query: string): LabSystemNavTree {
  const filtered = labScenarioFilterByQuery(query)
  const filteredIds = new Set(filtered.map((scenario) => scenario.id))
  const integration = labIntegrationScenarios().filter((scenario) =>
    filteredIds.has(scenario.id)
  )

  const categories = LAB_SYSTEM_CATEGORIES.map((category) => {
    const systems = labSystemsInCategory(category.id)
      .map((system) => {
        const scenarios = labScenariosForSystem(system).filter((scenario) =>
          filteredIds.has(scenario.id)
        )
        return {
          id: system.id,
          label: system.label,
          scenarios,
        }
      })
      .filter((system) => system.scenarios.length > 0)

    return {
      id: category.id,
      label: category.label,
      systems,
    }
  }).filter((category) => category.systems.length > 0)

  return { categories, integration }
}

export function labFlatSystemsCount(): number {
  return LAB_SYSTEMS.length
}
