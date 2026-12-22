"use client"

import { useLabSidebarOpen } from "@modules/lab/hooks/use-lab-sidebar-preferences"
import type { LabScenario } from "@modules/lab/lab-scenario.types"
import { labScenarioById } from "@modules/lab/lab-scenario-registry"
import { LAB_SCENARIO_SIDEBAR_WIDTH } from "@modules/lab/lab-sidebar-preferences.constants"
import type {
  LabSystemCategoryId,
  LabSystemId,
} from "@modules/lab/lab-system-registry"
import { labScenarioNavLabel } from "@modules/lab/utils/lab-scenario-nav"
import { labBuildSystemNavTree } from "@modules/lab/utils/lab-system-nav"
import { Button } from "@workspace/ui/components/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@workspace/ui/components/collapsible"
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@workspace/ui/components/sidebar"
import { cn } from "@workspace/ui/lib/utils"
import {
  ChevronRightIcon,
  ChevronsDownUpIcon,
  ChevronsUpDownIcon,
  FlaskConicalIcon,
} from "lucide-react"
import type { CSSProperties } from "react"
import { useCallback, useMemo, useState } from "react"

type LabScenarioSidebarProps = Readonly<{
  query: string
  onQueryChange: (value: string) => void
  selectedId: string
  onSelect: (id: string) => void
  disabled?: boolean
}>

function LabScenarioSidebarRail({
  query,
  onQueryChange,
  selectedId,
  onSelect,
  disabled,
}: LabScenarioSidebarProps) {
  const { state } = useSidebar()
  const navTree = useMemo(() => labBuildSystemNavTree(query), [query])
  const selected = labScenarioById(selectedId)
  const selectedCategory = selected
    ? navTree.categories.find((category) =>
        category.systems.some((system) =>
          system.scenarios.some((scenario) => scenario.id === selected.id)
        )
      )
    : undefined
  const selectedSystem = selectedCategory?.systems.find((system) =>
    system.scenarios.some((scenario) => scenario.id === selectedId)
  )
  const [openCategories, setOpenCategories] = useState<
    ReadonlySet<LabSystemCategoryId>
  >(() => new Set(selectedCategory ? [selectedCategory.id] : []))
  const [openSystems, setOpenSystems] = useState<ReadonlySet<string>>(() => {
    const initial = new Set<string>()
    if (selectedCategory && selectedSystem) {
      initial.add(`${selectedCategory.id}:${selectedSystem.id}`)
    }
    return initial
  })

  const systemKey = useCallback(
    (categoryId: LabSystemCategoryId, systemId: LabSystemId) =>
      `${categoryId}:${systemId}`,
    []
  )

  const isCategoryOpen = useCallback(
    (categoryId: LabSystemCategoryId) => {
      if (query.trim()) return true
      return openCategories.has(categoryId)
    },
    [openCategories, query]
  )

  const isSystemOpen = useCallback(
    (categoryId: LabSystemCategoryId, systemId: LabSystemId) => {
      if (query.trim()) return true
      return openSystems.has(systemKey(categoryId, systemId))
    },
    [openSystems, query, systemKey]
  )

  const setCategoryOpen = useCallback(
    (categoryId: LabSystemCategoryId, open: boolean) => {
      setOpenCategories((previous) => {
        const next = new Set(previous)
        if (open) next.add(categoryId)
        else next.delete(categoryId)
        return next
      })
    },
    []
  )

  const setSystemOpen = useCallback(
    (categoryId: LabSystemCategoryId, systemId: LabSystemId, open: boolean) => {
      const key = systemKey(categoryId, systemId)
      setOpenSystems((previous) => {
        const next = new Set(previous)
        if (open) next.add(key)
        else next.delete(key)
        return next
      })
    },
    [systemKey]
  )

  const expandAll = useCallback(() => {
    setOpenCategories(
      new Set(navTree.categories.map((category) => category.id))
    )
    const keys = navTree.categories.flatMap((category) =>
      category.systems.map((system) => systemKey(category.id, system.id))
    )
    setOpenSystems(new Set(keys))
  }, [navTree.categories, systemKey])

  const collapseAll = useCallback(() => {
    setOpenCategories(new Set())
    setOpenSystems(new Set())
  }, [])

  const footerCountLabel = useMemo(() => {
    let total = navTree.integration.length
    for (const category of navTree.categories) {
      for (const system of category.systems) {
        total += system.scenarios.length
      }
    }
    const needle = query.trim()
    if (!needle) return `${total} scenarios`
    return `${total} matches`
  }, [navTree, query])

  return (
    <div
      className={cn(
        "group text-sidebar-foreground bg-sidebar flex h-full min-h-0 shrink-0 flex-col border-r transition-[width] duration-200 ease-linear",
        state === "collapsed"
          ? "w-(--sidebar-width-icon)"
          : "w-(--sidebar-width)"
      )}
      data-collapsible={state === "collapsed" ? "icon" : ""}
      data-slot="lab-scenario-sidebar"
    >
      <SidebarHeader className="border-sidebar-border shrink-0 gap-1.5 border-b p-2">
        <div className="flex items-center gap-1">
          <SidebarTrigger className="shrink-0" />
          <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden group-data-[collapsible=icon]:hidden">
            <span className="flex size-8 shrink-0 items-center justify-center">
              <FlaskConicalIcon className="size-4" aria-hidden />
            </span>
            <span className="truncate text-sm font-medium">Developer Lab</span>
          </div>
        </div>
        <SidebarInput
          className="group-data-[collapsible=icon]:hidden"
          placeholder="Search scenarios…"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          aria-label="Search scenarios"
        />
        <div className="flex gap-1 group-data-[collapsible=icon]:hidden">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 flex-1 px-2 text-xs"
            onClick={expandAll}
          >
            <ChevronsUpDownIcon className="size-3.5" aria-hidden />
            Expand all
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 flex-1 px-2 text-xs"
            onClick={collapseAll}
          >
            <ChevronsDownUpIcon className="size-3.5" aria-hidden />
            Collapse all
          </Button>
        </div>
      </SidebarHeader>

      <SidebarContent className="gap-0 p-0">
        <SidebarGroup className="p-1">
          <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">
            Systems
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {navTree.categories.map((category) => (
                <LabSystemCategoryCollapsible
                  key={category.id}
                  categoryId={category.id}
                  disabled={disabled}
                  label={category.label}
                  open={isCategoryOpen(category.id)}
                  selectedId={selectedId}
                  systems={category.systems}
                  isSystemOpen={isSystemOpen}
                  onCategoryOpenChange={setCategoryOpen}
                  onSystemOpenChange={setSystemOpen}
                  onSelect={onSelect}
                />
              ))}
              {navTree.integration.length > 0 ? (
                <LabIntegrationScenariosGroup
                  disabled={disabled}
                  onSelect={onSelect}
                  scenarios={navTree.integration}
                  selectedId={selectedId}
                />
              ) : null}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-sidebar-border text-muted-foreground shrink-0 border-t p-2 text-center text-[10px] group-data-[collapsible=icon]:hidden">
        {navTree.categories.length} categories · {footerCountLabel}
      </SidebarFooter>
    </div>
  )
}

type LabSystemCategoryCollapsibleProps = Readonly<{
  categoryId: LabSystemCategoryId
  label: string
  systems: readonly {
    id: LabSystemId
    label: string
    scenarios: readonly LabScenario[]
  }[]
  selectedId: string
  open: boolean
  disabled?: boolean
  isSystemOpen: (
    categoryId: LabSystemCategoryId,
    systemId: LabSystemId
  ) => boolean
  onCategoryOpenChange: (categoryId: LabSystemCategoryId, open: boolean) => void
  onSystemOpenChange: (
    categoryId: LabSystemCategoryId,
    systemId: LabSystemId,
    open: boolean
  ) => void
  onSelect: (id: string) => void
}>

function LabScenarioListItems({
  scenarios,
  selectedId,
  disabled,
  onSelect,
}: Readonly<{
  scenarios: readonly LabScenario[]
  selectedId: string
  disabled?: boolean
  onSelect: (id: string) => void
}>) {
  return (
    <>
      {scenarios.map((scenario) => {
        const active = scenario.id === selectedId
        return (
          <SidebarMenuSubItem key={scenario.id}>
            <SidebarMenuSubButton
              isActive={active}
              size="sm"
              render={
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onSelect(scenario.id)}
                />
              }
            >
              <span>{labScenarioNavLabel(scenario)}</span>
            </SidebarMenuSubButton>
          </SidebarMenuSubItem>
        )
      })}
    </>
  )
}

function LabSystemCategoryCollapsible({
  categoryId,
  label,
  systems,
  selectedId,
  open,
  onCategoryOpenChange,
  onSystemOpenChange,
  isSystemOpen,
  onSelect,
  disabled = false,
}: LabSystemCategoryCollapsibleProps) {
  return (
    <Collapsible
      className="group/collapsible"
      open={open}
      onOpenChange={(next) => onCategoryOpenChange(categoryId, next)}
    >
      <SidebarMenuItem>
        <CollapsibleTrigger
          render={
            <SidebarMenuButton
              className="h-8"
              size="sm"
              tooltip={label}
              type="button"
            />
          }
        >
          <span className="truncate">{label}</span>
          <ChevronRightIcon
            className={cn(
              "ms-auto size-4 shrink-0 transition-transform duration-200",
              open && "rotate-90"
            )}
            aria-hidden
          />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub className="mx-2 px-1.5">
            {systems.map((system) => {
              const systemOpen = isSystemOpen(categoryId, system.id)
              return (
                <Collapsible
                  key={system.id}
                  className="group/system"
                  open={systemOpen}
                  onOpenChange={(next) =>
                    onSystemOpenChange(categoryId, system.id, next)
                  }
                >
                  <SidebarMenuSubItem>
                    <CollapsibleTrigger
                      render={
                        <SidebarMenuSubButton
                          className="h-7"
                          size="sm"
                          type="button"
                        />
                      }
                    >
                      <span className="truncate">{system.label}</span>
                      <ChevronRightIcon
                        className={cn(
                          "ms-auto size-3.5 shrink-0 transition-transform duration-200",
                          systemOpen && "rotate-90"
                        )}
                        aria-hidden
                      />
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub className="ms-2 border-l ps-1.5">
                        <LabScenarioListItems
                          disabled={disabled}
                          onSelect={onSelect}
                          scenarios={system.scenarios}
                          selectedId={selectedId}
                        />
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </SidebarMenuSubItem>
                </Collapsible>
              )
            })}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  )
}

function LabIntegrationScenariosGroup({
  scenarios,
  selectedId,
  disabled,
  onSelect,
}: Readonly<{
  scenarios: readonly LabScenario[]
  selectedId: string
  disabled?: boolean
  onSelect: (id: string) => void
}>) {
  const [open, setOpen] = useState(true)
  return (
    <Collapsible
      className="group/collapsible"
      open={open}
      onOpenChange={setOpen}
    >
      <SidebarMenuItem>
        <CollapsibleTrigger
          render={
            <SidebarMenuButton
              className="h-8"
              size="sm"
              tooltip="Integration scenarios"
              type="button"
            />
          }
        >
          <span className="truncate">Integration</span>
          <ChevronRightIcon
            className={cn(
              "ms-auto size-4 shrink-0 transition-transform duration-200",
              open && "rotate-90"
            )}
            aria-hidden
          />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub className="mx-2 px-1.5">
            <LabScenarioListItems
              disabled={disabled}
              onSelect={onSelect}
              scenarios={scenarios}
              selectedId={selectedId}
            />
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  )
}

export function LabScenarioSidebar(props: LabScenarioSidebarProps) {
  const { open, setOpen } = useLabSidebarOpen()

  return (
    <SidebarProvider
      className="flex h-full min-h-0 w-auto min-w-0 shrink-0 flex-col"
      enableKeyboardShortcut={false}
      open={open}
      onOpenChange={setOpen}
      style={
        {
          "--sidebar-width": LAB_SCENARIO_SIDEBAR_WIDTH,
        } as CSSProperties
      }
    >
      <LabScenarioSidebarRail {...props} />
    </SidebarProvider>
  )
}
