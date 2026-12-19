"use client"

import type {
  LabScenario,
  LabScenarioCategory,
} from "@modules/lab/lab-scenario.types"
import {
  labScenarioFilterByQuery,
  labScenarioGroupByCategory,
  labScenarioOrderedCategories,
} from "@modules/lab/utils/lab-scenario-nav"
import {
  labSidebarPreferencesGetExpandedSet,
  labSidebarPreferencesGetSnapshot,
  labSidebarPreferencesLoadFromStorage,
  labSidebarPreferencesSetExpanded,
  labSidebarPreferencesSetOpen,
  labSidebarPreferencesSubscribe,
} from "@modules/lab/utils/lab-sidebar-preferences"
import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react"

function categoriesFromSet(
  expanded: ReadonlySet<LabScenarioCategory>
): readonly LabScenarioCategory[] {
  return [...expanded]
}

type UseLabScenarioNavExpansionOptions = Readonly<{
  selectedId: string
  selectedCategory: LabScenarioCategory | undefined
  grouped: ReadonlyMap<LabScenarioCategory, readonly LabScenario[]>
  searchQuery: string
}>

export function useLabSidebarOpen(): Readonly<{
  open: boolean
  setOpen: (open: boolean) => void
}> {
  const snapshot = useSyncExternalStore(
    labSidebarPreferencesSubscribe,
    labSidebarPreferencesGetSnapshot,
    () => labSidebarPreferencesGetSnapshot()
  )

  useEffect(() => {
    labSidebarPreferencesLoadFromStorage()
  }, [])

  const setOpen = useCallback((open: boolean) => {
    labSidebarPreferencesSetOpen(open)
  }, [])

  return { open: snapshot.open, setOpen }
}

export function useLabScenarioNavExpansion({
  selectedCategory,
  grouped,
  searchQuery,
}: UseLabScenarioNavExpansionOptions): Readonly<{
  isCategoryOpen: (category: LabScenarioCategory) => boolean
  setCategoryOpen: (category: LabScenarioCategory, open: boolean) => void
  expandAll: () => void
  collapseAll: () => void
}> {
  useEffect(() => {
    labSidebarPreferencesLoadFromStorage()
  }, [])

  useSyncExternalStore(
    labSidebarPreferencesSubscribe,
    labSidebarPreferencesGetSnapshot,
    () => labSidebarPreferencesGetSnapshot()
  )

  const expandedSet = labSidebarPreferencesGetExpandedSet()
  const needle = searchQuery.trim()

  const isCategoryOpen = useCallback(
    (category: LabScenarioCategory): boolean => {
      if (needle && grouped.has(category)) return true
      if (selectedCategory === category) return true
      return expandedSet.has(category)
    },
    [expandedSet, grouped, needle, selectedCategory]
  )

  const setCategoryOpen = useCallback(
    (category: LabScenarioCategory, open: boolean) => {
      const next = new Set(labSidebarPreferencesGetExpandedSet())
      if (open) {
        next.add(category)
      } else {
        next.delete(category)
      }
      labSidebarPreferencesSetExpanded(categoriesFromSet(next))
    },
    []
  )

  const expandAll = useCallback(() => {
    const categories = labScenarioOrderedCategories(grouped)
    labSidebarPreferencesSetExpanded(categories)
  }, [grouped])

  const collapseAll = useCallback(() => {
    labSidebarPreferencesSetExpanded([])
  }, [])

  useEffect(() => {
    if (!selectedCategory) return
    const next = new Set(labSidebarPreferencesGetExpandedSet())
    if (next.has(selectedCategory)) return
    next.add(selectedCategory)
    labSidebarPreferencesSetExpanded(categoriesFromSet(next))
  }, [selectedCategory])

  useEffect(() => {
    if (!needle) return
    const categories = labScenarioOrderedCategories(grouped)
    const next = new Set(labSidebarPreferencesGetExpandedSet())
    let changed = false
    for (const category of categories) {
      if (!next.has(category)) {
        next.add(category)
        changed = true
      }
    }
    if (changed) {
      labSidebarPreferencesSetExpanded(categoriesFromSet(next))
    }
  }, [grouped, needle])

  return {
    collapseAll,
    expandAll,
    isCategoryOpen,
    setCategoryOpen,
  }
}

export function useLabScenarioNavGrouping(searchQuery: string): Readonly<{
  grouped: ReadonlyMap<LabScenarioCategory, readonly LabScenario[]>
  categories: readonly LabScenarioCategory[]
}> {
  return useMemo(() => {
    const filtered = labScenarioFilterByQuery(searchQuery)
    const grouped = labScenarioGroupByCategory(filtered)
    const categories = labScenarioOrderedCategories(grouped)
    return { categories, grouped }
  }, [searchQuery])
}
