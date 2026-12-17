"use client"

import { SHELL_INSET_MAIN_CLASS } from "@modules/shell/shell.constants"
import { SidebarInset, SidebarProvider } from "@workspace/ui/components/sidebar"
import { TooltipProvider } from "@workspace/ui/components/tooltip"
import dynamic from "next/dynamic"

const ShellAppSidebar = dynamic(
  () =>
    import("@modules/shell/components/shell-app-sidebar").then((module) => ({
      default: module.ShellAppSidebar,
    })),
  { ssr: false }
)

const ShellSceneInset = dynamic(
  () =>
    import("@modules/shell/components/shell-scene-inset").then((module) => ({
      default: module.ShellSceneInset,
    })),
  { ssr: false }
)

export function ShellAppLayout() {
  return (
    <TooltipProvider>
      <SidebarProvider className="h-svh min-h-0 w-full">
        <ShellAppSidebar />
        <SidebarInset className={SHELL_INSET_MAIN_CLASS}>
          <ShellSceneInset />
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
