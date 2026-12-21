"use client"

import { SHELL_INSET_MAIN_CLASS } from "@features/header"
import { SidebarInset } from "@workspace/ui/components/sidebar"
import { cn } from "@workspace/ui/lib/utils"
import dynamic from "next/dynamic"
import { LabShellLayout } from "@/components/lab-shell-layout"

const MapLabShell = dynamic(
  () =>
    import("@modules/map").then((module) => ({ default: module.MapLabShell })),
  {
    ssr: false,
    loading: () => (
      <output
        className="bg-background block min-h-svh w-full"
        aria-busy="true"
        aria-label="Loading map lab"
      />
    ),
  }
)

export function MapLabPageClient() {
  return (
    <LabShellLayout>
      <SidebarInset
        className={cn(SHELL_INSET_MAIN_CLASS, "min-h-0 min-w-0 flex-1")}
      >
        <MapLabShell />
      </SidebarInset>
    </LabShellLayout>
  )
}
