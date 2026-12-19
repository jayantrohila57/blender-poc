"use client"

import { SHELL_INSET_MAIN_CLASS } from "@modules/shell/shell.constants"
import { SidebarInset } from "@workspace/ui/components/sidebar"
import { cn } from "@workspace/ui/lib/utils"
import dynamic from "next/dynamic"

const ShellLabLayout = dynamic(
  () =>
    import("@modules/shell/components/shell-lab-layout").then((module) => ({
      default: module.ShellLabLayout,
    })),
  { ssr: false }
)

const AbilitiesLabShell = dynamic(
  () =>
    import("@modules/abilities").then((module) => ({
      default: module.AbilitiesLabShell,
    })),
  {
    ssr: false,
    loading: () => (
      <output
        className="bg-background block min-h-svh w-full"
        aria-busy="true"
        aria-label="Loading ability lab"
      />
    ),
  }
)

export function AbilitiesLabPageClient() {
  return (
    <ShellLabLayout>
      <SidebarInset
        className={cn(SHELL_INSET_MAIN_CLASS, "min-h-0 min-w-0 flex-1")}
      >
        <AbilitiesLabShell />
      </SidebarInset>
    </ShellLabLayout>
  )
}
