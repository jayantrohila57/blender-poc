"use client"

import { SHELL_INSET_MAIN_CLASS } from "@features/header"
import { SidebarInset } from "@workspace/ui/components/sidebar"
import { cn } from "@workspace/ui/lib/utils"
import dynamic from "next/dynamic"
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

export function LabPageClient() {
  return (
    <LabShellLayout>
      <SidebarInset
        className={cn(SHELL_INSET_MAIN_CLASS, "min-h-0 min-w-0 flex-1")}
      >
        <LabShell inspectorPanel={<LabInspectorPanel />} />
      </SidebarInset>
    </LabShellLayout>
  )
}
