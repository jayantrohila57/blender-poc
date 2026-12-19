"use client"

import { Button } from "@workspace/ui/components/button"
import { useSidebar } from "@workspace/ui/components/sidebar"
import { cn } from "@workspace/ui/lib/utils"
import { PanelLeftIcon, PanelRightIcon } from "lucide-react"

type ShellSidebarTriggerProps = React.ComponentProps<typeof Button> & {
  side: "left" | "right"
}

export function ShellSidebarTrigger({
  className,
  onClick,
  side,
  ...props
}: ShellSidebarTriggerProps) {
  const { toggleSidebar } = useSidebar()
  const Icon = side === "left" ? PanelLeftIcon : PanelRightIcon

  return (
    <Button
      className={cn("size-7", className)}
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event)
        toggleSidebar()
      }}
      size="icon"
      variant="ghost"
      {...props}
    >
      <Icon />
      <span className="sr-only">Toggle Sidebar</span>
    </Button>
  )
}
