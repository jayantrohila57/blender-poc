"use client"

import { SHELL_INSET_MAIN_CLASS } from "@features/header"
import { SidebarInset } from "@workspace/ui/components/sidebar"
import { cn } from "@workspace/ui/lib/utils"
import dynamic from "next/dynamic"
import { GamePrototypeNav } from "@/components/game-prototype/game-prototype-nav"
import { LabShellLayout } from "@/components/lab-shell-layout"

const GamePrototypeInspectorPanel = dynamic(
  () =>
    import("@/components/game-prototype/game-prototype-inspector-panel").then(
      (module) => ({ default: module.GamePrototypeInspectorPanel })
    ),
  { ssr: false }
)

export function GamePrototypeDiagnosticsClient() {
  return (
    <LabShellLayout>
      <SidebarInset
        className={cn(SHELL_INSET_MAIN_CLASS, "min-h-0 min-w-0 flex-1")}
      >
        <GamePrototypeNav />
        <div className="p-4">
          <p className="text-muted-foreground mb-4 text-sm">
            Live session diagnostics mirror the Play inspector. Open Play for
            the combined viewport and inspector.
          </p>
          <GamePrototypeInspectorPanel />
        </div>
      </SidebarInset>
    </LabShellLayout>
  )
}
