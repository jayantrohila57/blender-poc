import type { LabScenarioCategory } from "@modules/lab/lab-scenario.types"
import {
  LAB_SIDEBAR_PREFERENCES_DEFAULT,
  LAB_SIDEBAR_PREFERENCES_STORAGE_KEY,
  LAB_SIDEBAR_PREFERENCES_VERSION,
  type LabSidebarPreferences,
} from "@modules/lab/lab-sidebar-preferences.constants"

let preferences: LabSidebarPreferences = { ...LAB_SIDEBAR_PREFERENCES_DEFAULT }
let cachedSnapshot: LabSidebarPreferences = { ...preferences }

export const labSidebarPreferencesServerSnapshot: LabSidebarPreferences = {
  ...LAB_SIDEBAR_PREFERENCES_DEFAULT,
}

const listeners = new Set<() => void>()

function emit(): void {
  cachedSnapshot = { ...preferences }
  for (const listener of listeners) {
    listener()
  }
}

function isCategory(value: string): value is LabScenarioCategory {
  return (
    value === "movement" ||
    value === "gravity" ||
    value === "jumping" ||
    value === "input" ||
    value === "camera" ||
    value === "voxel" ||
    value === "terrain" ||
    value === "environment" ||
    value === "water" ||
    value === "interaction" ||
    value === "hazards" ||
    value === "entities" ||
    value === "lighting" ||
    value === "editor" ||
    value === "objectives" ||
    value === "lifecycle" ||
    value === "performance"
  )
}

function normalizeExpanded(value: unknown): readonly LabScenarioCategory[] {
  if (!Array.isArray(value)) return []
  return value.filter((entry): entry is LabScenarioCategory => {
    return typeof entry === "string" && isCategory(entry)
  })
}

export function labSidebarPreferencesGetSnapshot(): LabSidebarPreferences {
  return cachedSnapshot
}

export function labSidebarPreferencesSubscribe(
  listener: () => void
): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function labSidebarPreferencesLoadFromStorage(): void {
  if (typeof window === "undefined") return
  try {
    const raw = window.localStorage.getItem(LAB_SIDEBAR_PREFERENCES_STORAGE_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw) as Partial<LabSidebarPreferences>
    if (parsed.version !== LAB_SIDEBAR_PREFERENCES_VERSION) return
    preferences = {
      version: LAB_SIDEBAR_PREFERENCES_VERSION,
      open: parsed.open !== false,
      expandedCategories: normalizeExpanded(parsed.expandedCategories),
    }
    emit()
  } catch {
    // ignore corrupt storage
  }
}

function persist(): void {
  if (typeof window === "undefined") return
  window.localStorage.setItem(
    LAB_SIDEBAR_PREFERENCES_STORAGE_KEY,
    JSON.stringify(preferences)
  )
}

export function labSidebarPreferencesSetOpen(open: boolean): void {
  preferences = { ...preferences, open }
  persist()
  emit()
}

export function labSidebarPreferencesSetExpanded(
  expandedCategories: readonly LabScenarioCategory[]
): void {
  preferences = { ...preferences, expandedCategories }
  persist()
  emit()
}

export function labSidebarPreferencesGetExpandedSet(): ReadonlySet<LabScenarioCategory> {
  return new Set(preferences.expandedCategories)
}
