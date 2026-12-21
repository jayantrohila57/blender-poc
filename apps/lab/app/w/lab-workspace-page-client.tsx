"use client"

import { SHELL_INSET_MAIN_CLASS } from "@features/header"
import {
  type LabSystemId,
  type LabWorkspaceViewId,
  labScenariosForSystem,
  labSystemById,
} from "@modules/lab"
import { Button } from "@workspace/ui/components/button"
import { SidebarInset } from "@workspace/ui/components/sidebar"
import { cn } from "@workspace/ui/lib/utils"
import Link from "next/link"
import { LabShellLayout } from "@/components/lab-shell-layout"

const WORKSPACE_VIEWS = [
  "playground",
  "scenarios",
  "registry",
  "documentation",
] as const satisfies readonly LabWorkspaceViewId[]

type LabWorkspacePageClientProps = Readonly<{
  systemId: string
  view: string
}>

export function LabWorkspacePageClient({
  systemId,
  view,
}: LabWorkspacePageClientProps) {
  const system = labSystemById(systemId as LabSystemId)
  const viewId = WORKSPACE_VIEWS.includes(view as LabWorkspaceViewId)
    ? (view as LabWorkspaceViewId)
    : "documentation"

  if (!system) {
    return (
      <LabShellLayout>
        <SidebarInset className={cn(SHELL_INSET_MAIN_CLASS, "p-6")}>
          <p className="text-muted-foreground text-sm">Unknown system.</p>
          <Button className="mt-4" render={<Link href="/" />}>
            Back to overview
          </Button>
        </SidebarInset>
      </LabShellLayout>
    )
  }

  const scenarios = labScenariosForSystem(system)

  return (
    <LabShellLayout>
      <SidebarInset
        className={cn(SHELL_INSET_MAIN_CLASS, "min-h-0 min-w-0 flex-1")}
      >
        <div className="flex h-full min-h-0 flex-col gap-4 overflow-y-auto p-6">
          <header className="space-y-1">
            <Button
              variant="link"
              className="h-auto p-0"
              render={<Link href="/" />}
            >
              Engine overview
            </Button>
            <h1 className="text-xl font-semibold">{system.label}</h1>
            <p className="text-muted-foreground text-sm">
              {system.description}
            </p>
          </header>

          <nav className="flex flex-wrap gap-2">
            {WORKSPACE_VIEWS.map((entry) => (
              <Button
                key={entry}
                size="sm"
                variant={entry === viewId ? "default" : "outline"}
                render={<Link href={`/w/${system.id}/${entry}`} />}
              >
                {entry}
              </Button>
            ))}
          </nav>

          {viewId === "playground" ? (
            <p className="text-muted-foreground text-sm">
              Load scenarios in the{" "}
              <Link className="text-foreground underline" href="/playground">
                playground
              </Link>{" "}
              with the system nav pre-filtered by scenario IDs.
            </p>
          ) : null}

          {viewId === "scenarios" ? (
            <ul className="space-y-2 text-sm">
              {scenarios.map((scenario) => (
                <li
                  key={scenario.id}
                  className="border-border flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2"
                >
                  <span>{scenario.title}</span>
                  <span className="text-muted-foreground text-xs">
                    {scenario.manualVerification}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}

          {viewId === "registry" ? (
            <p className="text-muted-foreground text-sm">
              Registry metadata for {system.label} lives in modules (
              <code className="text-xs">modules/{system.category}</code>). This
              view links engineering docs without duplicating gameplay logic.
            </p>
          ) : null}

          {viewId === "documentation" ? (
            <p className="text-muted-foreground text-sm">
              See <code className="text-xs">docs/developer-lab.md</code> and
              game-design references for {system.label}. Scenario instructions
              remain authoritative in the scenario registry.
            </p>
          ) : null}
        </div>
      </SidebarInset>
    </LabShellLayout>
  )
}
