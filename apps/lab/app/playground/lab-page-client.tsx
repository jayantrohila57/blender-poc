"use client"

import { SHELL_INSET_MAIN_CLASS } from "@features/header"
import type { LabFocusedScenarioGroup } from "@modules/lab"
import { Button } from "@workspace/ui/components/button"
import { SidebarInset } from "@workspace/ui/components/sidebar"
import { cn } from "@workspace/ui/lib/utils"
import dynamic from "next/dynamic"
import Link from "next/link"
import { LabShellLayout } from "@/components/lab-shell-layout"

const LabShell = dynamic(
  () => import("@modules/lab").then((module) => ({ default: module.LabShell })),
  {
    ssr: false,
    loading: () => (
      <output
        className="bg-background block min-h-svh w-full"
        aria-busy="true"
        aria-label="Loading developer lab"
      />
    ),
  }
)

const LabInspectorPanel = dynamic(
  () =>
    import("../../components/lab-inspector-panel").then((module) => ({
      default: module.LabInspectorPanel,
    })),
  { ssr: false }
)

export function LabPageClient({
  scenarioGroups,
  initialScenarioId,
}: Readonly<{
  scenarioGroups?: readonly LabFocusedScenarioGroup[]
  initialScenarioId?: string
}>) {
  return (
    <LabShellLayout>
      <SidebarInset
        className={cn(SHELL_INSET_MAIN_CLASS, "min-h-0 min-w-0 flex-1")}
      >
        {scenarioGroups ? (
          <header className="flex shrink-0 items-center justify-between gap-2 border-b px-3 py-2">
            <h1 className="font-semibold">{scenarioGroups[0]?.label} Lab</h1>
            <Button
              size="sm"
              variant="outline"
              render={<Link href="/playground" />}
            >
              All scenarios
            </Button>
          </header>
        ) : null}
        <LabShell
          scenarioGroups={scenarioGroups}
          initialScenarioId={initialScenarioId}
          inspectorPanel={<LabInspectorPanel />}
        />
      </SidebarInset>
    </LabShellLayout>
  )
}
