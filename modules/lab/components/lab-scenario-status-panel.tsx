"use client"

import type { LabScenario } from "@modules/lab/lab-scenario.types"
import { cn } from "@workspace/ui/lib/utils"

type LabScenarioStatusPanelProps = Readonly<{
  scenario: LabScenario
}>

function statusTone(status: LabScenario["status"]): string {
  switch (status) {
    case "implemented":
      return "text-emerald-600 dark:text-emerald-400"
    case "in_progress":
      return "text-amber-600 dark:text-amber-400"
    case "blocked":
    case "incomplete":
      return "text-destructive"
    case "deferred":
    case "pending":
      return "text-muted-foreground"
    default:
      return "text-muted-foreground"
  }
}

function verificationLabel(value: LabScenario["manualVerification"]): string {
  switch (value) {
    case "verified":
      return "Verified manually"
    case "partial":
      return "Partially verified"
    case "blocked_hardware":
      return "Needs hardware"
    case "not_run":
      return "Not run yet"
    case "pending":
      return "Verification pending"
    default:
      return value
  }
}

export function LabScenarioStatusPanel({
  scenario,
}: LabScenarioStatusPanelProps) {
  return (
    <section
      className="text-muted-foreground mb-4 space-y-2 border-b pb-3 text-xs"
      aria-label="Scenario implementation status"
    >
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <p>
          <span className="text-foreground font-medium">Implementation:</span>{" "}
          <span className={cn("capitalize", statusTone(scenario.status))}>
            {scenario.status.replace("_", " ")}
          </span>
        </p>
        <p>
          <span className="text-foreground font-medium">Verification:</span>{" "}
          {verificationLabel(scenario.manualVerification)}
        </p>
        <p>
          <span className="text-foreground font-medium">Runnable:</span>{" "}
          {scenario.runnable ? "Yes" : "Metadata only"}
        </p>
      </div>
      {scenario.requiredCapabilities.length > 0 ? (
        <p>
          <span className="text-foreground font-medium">Capabilities:</span>{" "}
          {scenario.requiredCapabilities.join(", ")}
        </p>
      ) : null}
    </section>
  )
}
