"use client"

import {
  useLabScenarioNavExpansion,
  useLabScenarioNavGrouping,
  useLabSidebarOpen,
} from "@modules/lab/hooks/use-lab-sidebar-preferences"
import type {
  LabScenario,
  LabScenarioCategory,
} from "@modules/lab/lab-scenario.types"
import { labScenarioById } from "@modules/lab/lab-scenario-registry"
import { LAB_SCENARIO_SIDEBAR_WIDTH } from "@modules/lab/lab-sidebar-preferences.constants"
import { LAB_SCENARIO_CATEGORY_ICON } from "@modules/lab/utils/lab-scenario-category-icons"
import {
  LAB_SCENARIO_CATEGORY_LABEL,
  labScenarioNavLabel,
} from "@modules/lab/utils/lab-scenario-nav"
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
  type LucideIcon,
} from "lucide-react"
import type { CSSProperties } from "react"
import { useMemo } from "react"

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
  const { categories, grouped } = useLabScenarioNavGrouping(query)
  const selected = labScenarioById(selectedId)
  const { collapseAll, expandAll, isCategoryOpen, setCategoryOpen } =
    useLabScenarioNavExpansion({
      grouped,
      searchQuery: query,
      selectedCategory: selected?.category,
      selectedId,
    })

  const footerCountLabel = useMemo(() => {
    let total = 0
    for (const list of grouped.values()) {
      total += list.length
    }
    const needle = query.trim()
    if (!needle) return `${total} scenarios`
    return `${total} matches`
  }, [grouped, query])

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
            Scenarios
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {categories.map((category) => {
                const scenarios = grouped.get(category) ?? []
                const CategoryIcon = LAB_SCENARIO_CATEGORY_ICON[category]
                const label = LAB_SCENARIO_CATEGORY_LABEL[category]
                const open = isCategoryOpen(category)
                return (
                  <LabScenarioCategoryCollapsible
                    key={category}
                    category={category}
                    disabled={disabled}
                    label={label}
                    open={open}
                    scenarios={scenarios}
                    selectedId={selectedId}
                    categoryIcon={CategoryIcon}
                    onOpenChange={setCategoryOpen}
                    onSelect={onSelect}
                  />
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-sidebar-border text-muted-foreground shrink-0 border-t p-2 text-center text-[10px] group-data-[collapsible=icon]:hidden">
        {categories.length} categories · {footerCountLabel}
      </SidebarFooter>
    </div>
  )
}

type LabScenarioCategoryCollapsibleProps = Readonly<{
  category: LabScenarioCategory
  label: string
  categoryIcon: LucideIcon
  scenarios: readonly LabScenario[]
  selectedId: string
  open: boolean
  onOpenChange: (category: LabScenarioCategory, open: boolean) => void
  onSelect: (id: string) => void
  disabled?: boolean
}>

function LabScenarioCategoryCollapsible({
  category,
  label,
  categoryIcon: CategoryIcon,
  scenarios,
  selectedId,
  open,
  onOpenChange,
  onSelect,
  disabled = false,
}: LabScenarioCategoryCollapsibleProps) {
  return (
    <Collapsible
      className="group/collapsible"
      open={open}
      onOpenChange={(next) => onOpenChange(category, next)}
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
          <CategoryIcon className="size-4" aria-hidden />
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
