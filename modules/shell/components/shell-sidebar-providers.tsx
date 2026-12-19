"use client"

import { ShellSidebarHotkeys } from "@modules/shell/components/shell-sidebar-hotkeys"
import { SHELL_INSET_MAIN_CLASS } from "@modules/shell/shell.constants"
import { useShellSidebarStore } from "@modules/shell/stores/shell-sidebar-store"
import { SidebarInset, SidebarProvider } from "@workspace/ui/components/sidebar"
import { cn } from "@workspace/ui/lib/utils"
import type { ReactNode } from "react"

type ShellSidebarProvidersProps = Readonly<{
  leftSidebar: ReactNode
  /** Omit on routes that host their own inspector (e.g. Developer Lab). */
  rightSidebar?: ReactNode | null
  children: ReactNode
}>

export function ShellSidebarProviders({
  leftSidebar,
  rightSidebar,
  children,
}: ShellSidebarProvidersProps) {
  const leftOpen = useShellSidebarStore((state) => state.leftOpen)
  const rightOpen = useShellSidebarStore((state) => state.rightOpen)
  const setLeftOpen = useShellSidebarStore((state) => state.setLeftOpen)
  const setRightOpen = useShellSidebarStore((state) => state.setRightOpen)

  return (
    <>
      <ShellSidebarHotkeys />
      <SidebarProvider
        className="h-svh min-h-0 w-full"
        enableKeyboardShortcut
        onOpenChange={setLeftOpen}
        open={leftOpen}
      >
        {leftSidebar}
        <div className="flex min-h-0 min-w-0 flex-1">
          <SidebarInset className={cn(SHELL_INSET_MAIN_CLASS, "min-w-0")}>
            {children}
          </SidebarInset>
          {rightSidebar ? (
            <SidebarProvider
              className="flex h-full w-auto shrink-0 flex-col"
              enableKeyboardShortcut={false}
              onOpenChange={setRightOpen}
              open={rightOpen}
            >
              {rightSidebar}
            </SidebarProvider>
          ) : null}
        </div>
      </SidebarProvider>
    </>
  )
}
