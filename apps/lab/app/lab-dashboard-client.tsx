"use client"

import { SHELL_INSET_MAIN_CLASS } from "@features/header"
import {
  LAB_SCENARIO_COUNT,
  LAB_SCENARIOS,
  LAB_SYSTEM_CATEGORIES,
  labIntegrationScenarios,
  labScenariosForSystem,
  labSystemsInCategory,
} from "@modules/lab"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { SidebarInset } from "@workspace/ui/components/sidebar"
import { cn } from "@workspace/ui/lib/utils"
import Link from "next/link"
import { LabShellLayout } from "@/components/lab-shell-layout"

function scenarioStatusSummary(): Readonly<{
  implemented: number
  verified: number
}> {
  let implemented = 0
  let verified = 0
  for (const scenario of LAB_SCENARIOS) {
    if (scenario.status === "implemented") implemented += 1
    if (scenario.manualVerification === "verified") verified += 1
  }
  return { implemented, verified }
}

export function LabDashboardClient() {
  const summary = scenarioStatusSummary()
  const integration = labIntegrationScenarios()

  return (
    <LabShellLayout>
      <SidebarInset
        className={cn(SHELL_INSET_MAIN_CLASS, "min-h-0 min-w-0 flex-1")}
      >
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 overflow-y-auto p-6">
          <header className="space-y-2">
            <p className="text-muted-foreground text-sm">Developer Lab</p>
            <h1 className="text-2xl font-semibold tracking-tight">
              Engine overview
            </h1>
            <p className="text-muted-foreground max-w-2xl text-sm">
              System-oriented workspaces for interactive scenarios, registries,
              and documentation. Gameplay runs on the production engine stack.
            </p>
          </header>

          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Registered scenarios</CardDescription>
                <CardTitle className="text-3xl tabular-nums">
                  {LAB_SCENARIO_COUNT}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Implemented</CardDescription>
                <CardTitle className="text-3xl tabular-nums">
                  {summary.implemented}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Manually verified</CardDescription>
                <CardTitle className="text-3xl tabular-nums">
                  {summary.verified}
                </CardTitle>
              </CardHeader>
            </Card>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button render={<Link href="/game-prototype/play" />}>
              Game prototype
            </Button>
            <Button variant="outline" render={<Link href="/playground" />}>
              Open playground
            </Button>
            <Button variant="outline" render={<Link href="/map" />}>
              Map lab
            </Button>
            <Button variant="outline" render={<Link href="/abilities" />}>
              Abilities
            </Button>
            <Button variant="outline" render={<Link href="/environment" />}>
              Environment
            </Button>
          </div>

          {LAB_SYSTEM_CATEGORIES.map((category) => {
            const systems = labSystemsInCategory(category.id)
            return (
              <section key={category.id} className="space-y-3">
                <div>
                  <h2 className="text-lg font-medium">{category.label}</h2>
                  <p className="text-muted-foreground text-sm">
                    {category.description}
                  </p>
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  {systems.map((system) => {
                    const scenarios = labScenariosForSystem(system)
                    return (
                      <Card key={system.id}>
                        <CardHeader className="pb-2">
                          <div className="flex items-start justify-between gap-2">
                            <CardTitle className="text-base">
                              {system.label}
                            </CardTitle>
                            <Badge variant="secondary">
                              {scenarios.length} scenarios
                            </Badge>
                          </div>
                          <CardDescription>
                            {system.description}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-wrap gap-2">
                          {system.workspaceViews.map((view) => (
                            <Button
                              key={view}
                              size="sm"
                              variant="outline"
                              render={<Link href={`/w/${system.id}/${view}`} />}
                            >
                              {view}
                            </Button>
                          ))}
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              </section>
            )
          })}

          <section className="space-y-3">
            <div>
              <h2 className="text-lg font-medium">Integration scenarios</h2>
              <p className="text-muted-foreground text-sm">
                Cross-system flows spanning multiple engine domains.
              </p>
            </div>
            <Card>
              <CardContent className="flex flex-col gap-2 pt-6">
                {integration.map((scenario) => (
                  <div
                    key={scenario.id}
                    className="flex flex-wrap items-center justify-between gap-2 border-b py-2 last:border-0"
                  >
                    <div>
                      <p className="text-sm font-medium">{scenario.title}</p>
                      <p className="text-muted-foreground text-xs">
                        {scenario.id}
                      </p>
                    </div>
                    <Badge variant="outline">{scenario.status}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </section>
        </div>
      </SidebarInset>
    </LabShellLayout>
  )
}
