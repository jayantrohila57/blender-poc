"use client"

import { SHELL_INSET_MAIN_CLASS } from "@features/header"
import { SidebarInset } from "@workspace/ui/components/sidebar"
import { cn } from "@workspace/ui/lib/utils"
import dynamic from "next/dynamic"
import { LabShellLayout } from "@/components/lab-shell-layout"

const GamePrototypePlayShell = dynamic(
  () =>
    import("@/components/game-prototype/game-prototype-play-shell").then(
      (module) => ({ default: module.GamePrototypePlayShell })
    ),
  {
    ssr: false,
    loading: () => (
      <output
        className="bg-background block min-h-svh w-full"
        aria-busy="true"
        aria-label="Loading game prototype"
      />
    ),
  }
)

export function GamePrototypePlayPageClient() {
  return (
    <LabShellLayout>
      <SidebarInset
        className={cn(
          SHELL_INSET_MAIN_CLASS,
          "flex min-h-0 min-w-0 flex-1 flex-col"
        )}
      >
        <GamePrototypePlayShell />
      </SidebarInset>
    </LabShellLayout>
  )
}
