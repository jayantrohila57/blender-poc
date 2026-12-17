"use client"

import { ShellSidebarProviders } from "@modules/shell/components/shell-sidebar-providers"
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

const ShellSecondarySidebar = dynamic(
  () =>
    import("@modules/shell/components/shell-secondary-sidebar").then(
      (module) => ({
        default: module.ShellSecondarySidebar,
      })
    ),
  { ssr: false }
)

export function ShellAppLayout() {
  return (
    <TooltipProvider>
      <ShellSidebarProviders
        leftSidebar={<ShellAppSidebar />}
        rightSidebar={<ShellSecondarySidebar />}
      >
        <ShellSceneInset />
      </ShellSidebarProviders>
    </TooltipProvider>
  )
}
